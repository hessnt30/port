"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import { FRAME, smallFrame, type Scene } from "./scenes";
import {
  IDLE_SETTLE,
  containRect,
  coverRect,
  introThenLoop,
  pingPong,
  resolve,
  smoothstep,
  type StoryPoint,
} from "./timeline";

type Frame = ImageBitmap | HTMLImageElement;
type Layer = { url: string; alpha: number };
type Tier = "sm" | "lg";

const MAX_DPR = 2;
const MB = 1024 * 1024;
/** Decoded pixels are 4 bytes each, so keep only nearby scenes in memory. */
const BUDGET: Record<Tier, number> = { sm: 100 * MB, lg: 320 * MB };
const CONCURRENCY: Record<Tier, number> = { sm: 3, lg: 4 };
const FALLBACK_BYTES: Record<Tier, number> = {
  sm: 576 * 1024 * 4,
  lg: 1080 * 1920 * 4,
};

async function fetchBlob(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  return response.blob();
}

async function decodeFrame(blob: Blob): Promise<Frame> {
  try {
    return await createImageBitmap(blob);
  } catch {
    const img = new Image();
    img.decoding = "async";
    img.src = URL.createObjectURL(blob);
    try {
      await img.decode();
    } catch (error) {
      URL.revokeObjectURL(img.src);
      throw error;
    }
    return img;
  }
}

function releaseFrame(frame: Frame) {
  if ("close" in frame) frame.close();
  else URL.revokeObjectURL(frame.src);
}

function sceneFrames(scene: Scene | undefined) {
  if (scene?.kind !== "frames") return [];
  return [
    ...new Set([
      ...scene.idle.frames,
      ...(scene.idle.settleTo ? [scene.idle.settleTo] : []),
      ...(scene.transition?.frames ?? []),
    ]),
  ];
}

function frameSize(frame: Frame) {
  return "naturalWidth" in frame
    ? { width: frame.naturalWidth, height: frame.naturalHeight }
    : { width: frame.width, height: frame.height };
}

function pickTier(width: number, height: number): Tier {
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if (width < 768 || touch || (memory != null && memory <= 4)) return "sm";
  return height * dpr <= 1100 ? "sm" : "lg";
}

function idleLayers(
  idle: Extract<Scene, { kind: "frames" }>["idle"],
  timeSec: number,
): Layer[] {
  const { frames, fps, crossfade, introLoopFrom, introLoopTo } = idle;
  const indexAt = (time: number) =>
    introLoopFrom == null
      ? pingPong(time, fps, frames.length)
      : introThenLoop(time, fps, frames.length, introLoopFrom, introLoopTo);
  const current = frames[indexAt(timeSec)];
  if (!crossfade) return [{ url: current, alpha: 1 }];

  const next = frames[indexAt(timeSec + 1 / fps)];
  const mix = smoothstep(0.55, 1, (timeSec * fps) % 1);
  return [
    { url: current, alpha: 1 },
    { url: next, alpha: mix },
  ];
}

/** Which frames to draw (bottom to top) for a point on the story timeline. */
function pickLayers(
  pt: StoryPoint,
  scenes: Scene[],
  timeSec: number,
  introElapsed: number | null,
): Layer[] {
  const scene = scenes[pt.scene];

  if (scene.kind === "model") {
    const next = scenes[pt.scene + 1];
    return next?.kind === "frames"
      ? [{ url: next.idle.frames[0], alpha: 1 }]
      : [];
  }

  if (pt.phase === "transition" && scene.transition) {
    const { frames } = scene.transition;
    return [{ url: frames[Math.round(pt.t * (frames.length - 1))], alpha: 1 }];
  }

  const idleTime =
    scene.idle.introLoopFrom != null && introElapsed != null
      ? introElapsed
      : timeSec;
  const layers = idleLayers(scene.idle, idleTime);
  // Ease toward the transition's starting pose before scrubbing begins.
  if (scene.transition && pt.phase === "hold" && scene.idle.settle !== false) {
    const settle = smoothstep(IDLE_SETTLE, 1, pt.t);
    if (settle > 0) {
      layers.push({
        url: scene.idle.settleTo ?? scene.idle.frames[0],
        alpha: settle,
      });
    }
  }
  return layers;
}

export default function FrameCanvas({
  progress,
  scenes,
}: {
  progress: MotionValue<number>;
  scenes: Scene[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const cache = new Map<string, Frame>();
    const blobs = new Map<string, Promise<Blob>>();
    const loading = new Set<string>();
    const failed = new Set<string>();
    const byScene = scenes.map(sceneFrames);
    const sequenceOf = new Map<string, string[]>();
    for (const scene of scenes) {
      if (scene.kind !== "frames") continue;
      for (const list of [scene.idle.frames, scene.transition?.frames ?? []]) {
        for (const url of list) if (!sequenceOf.has(url)) sequenceOf.set(url, list);
      }
    }

    let cancelled = false;
    let lastKey = "";
    let raf = 0;
    let width = 0;
    let height = 0;
    let introScene = -1;
    let introStart = 0;
    let tier: Tier = "sm";
    let generation = 0;
    let frameBytes = FALLBACK_BYTES.sm;
    let wanted: string[] = [];
    let wantedSet = new Set<string>();
    let windowKey = "";
    let shown: string[] = [];

    const blobFor = (url: string) => {
      let blob = blobs.get(url);
      if (!blob) {
        blob = fetchBlob(tier === "sm" ? smallFrame(url) : url);
        blobs.set(url, blob);
        blob.catch(() => {
          if (blobs.get(url) === blob) blobs.delete(url);
        });
      }
      return blob;
    };

    const clearCache = () => {
      for (const frame of cache.values()) releaseFrame(frame);
      cache.clear();
      shown = [];
    };

    const pump = () => {
      if (cancelled) return;
      for (const url of wanted) {
        if (loading.size >= CONCURRENCY[tier]) return;
        if (cache.has(url) || loading.has(url) || failed.has(url)) continue;
        loading.add(url);
        const started = generation;
        blobFor(url)
          .then(decodeFrame)
          .then((frame) => {
            if (cancelled || started !== generation || !wantedSet.has(url)) {
              releaseFrame(frame);
              return;
            }
            const size = frameSize(frame);
            frameBytes = Math.max(1, size.width * size.height * 4);
            cache.set(url, frame);
          })
          .catch(() => {
            // A missing frame falls back to its neighbours.
            if (started === generation) failed.add(url);
          })
          .finally(() => {
            if (started !== generation) return;
            loading.delete(url);
            pump();
          });
      }
    };

    const evict = () => {
      for (const [url, frame] of cache) {
        if (wantedSet.has(url) || shown.includes(url)) continue;
        releaseFrame(frame);
        cache.delete(url);
      }
    };

    const updateWindow = (pt: StoryPoint, layers: Layer[]) => {
      const anchor = layers[0]?.url ?? "";
      const key = `${pt.scene}|${pt.phase}|${anchor}|${frameBytes}`;
      if (key === windowKey) return;
      windowKey = key;

      const current = byScene[pt.scene];
      const at = Math.max(0, current.indexOf(anchor));
      const nearest = current
        .map((url, index) => ({ url, distance: Math.abs(index - at) }))
        .sort((a, b) => a.distance - b.distance)
        .map((item) => item.url);

      const nextScene = scenes[pt.scene + 1];
      const next =
        nextScene?.kind === "model"
          ? (byScene[pt.scene + 2] ?? []).slice(0, 1)
          : (byScene[pt.scene + 1] ?? []);
      const prevScene = scenes[pt.scene - 1];
      const prev =
        prevScene?.kind === "model"
          ? [...(byScene[pt.scene - 2] ?? [])].reverse()
          : [...(byScene[pt.scene - 1] ?? [])].reverse();

      const limit = Math.max(
        layers.length,
        Math.floor(BUDGET[tier] / frameBytes),
      );
      const ordered = [
        ...layers.map((layer) => layer.url),
        ...nearest,
        ...next,
        ...prev,
      ];
      wanted = [...new Set(ordered)].slice(0, limit);
      wantedSet = new Set(wanted);
      evict();
      pump();
    };

    // Falls back to the nearest loaded frame of the same sequence while frames stream in.
    const source = (url: string) => {
      const hit = cache.get(url);
      if (hit) return { frame: hit, url };
      const list = sequenceOf.get(url);
      if (list) {
        const at = list.indexOf(url);
        for (let d = 1; d < list.length; d++) {
          for (const i of [at - d, at + d]) {
            const near = list[i] && cache.get(list[i]);
            if (near) return { frame: near, url: list[i] };
          }
        }
      }
      const held = shown[0] && cache.get(shown[0]);
      return held ? { frame: held, url: shown[0] } : null;
    };

    // Download the compressed files in the background so later scenes decode quickly.
    const prefetch = async (started: number) => {
      for (const url of byScene.flat()) {
        if (cancelled || started !== generation) return;
        await blobFor(url).catch(() => undefined);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = "high";
      lastKey = "";

      if (!width || !height) return;
      const nextTier = pickTier(width, height);
      if (generation > 0 && nextTier === tier) return;
      generation += 1;
      tier = nextTier;
      frameBytes = FALLBACK_BYTES[tier];
      clearCache();
      blobs.clear();
      loading.clear();
      failed.clear();
      wanted = [];
      wantedSet = new Set();
      windowKey = "";
      const started = generation;
      window.setTimeout(() => void prefetch(started), 800);
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!generation) return;
      const pt = resolve(progress.get(), scenes);
      const scene = scenes[pt.scene];
      const wantsIntro =
        scene.kind === "frames" && scene.idle.introLoopFrom != null;
      if (wantsIntro) {
        if (introScene !== pt.scene) {
          introScene = pt.scene;
          introStart = now;
        }
      } else {
        introScene = -1;
      }
      const introElapsed = wantsIntro ? (now - introStart) / 1000 : null;
      const picked = pickLayers(pt, scenes, now / 1000, introElapsed);
      updateWindow(pt, picked);
      const layers = picked
        .map((layer) => ({ ...layer, src: source(layer.url) }))
        .filter((layer) => layer.src && layer.alpha > 0.002);

      const key = layers
        .map((l) => `${l.src!.url}@${l.alpha.toFixed(3)}`)
        .join("|");
      if (key === lastKey) return;
      lastKey = key;

      ctx.clearRect(0, 0, width, height);
      for (const layer of layers) {
        const size = frameSize(layer.src!.frame);
        const portrait = size.height > size.width;
        const spec = portrait
          ? {
              ...size,
              focusX: width < 768 ? 0.5 : 0.82,
              focusY: 0.5,
            }
          : FRAME;
        const mobile = width < 768;
        const rect = portrait
          ? containRect(spec, width, mobile ? height * 0.56 : height)
          : coverRect(spec, width, height);
        if (portrait && mobile) rect.y += height * 0.06;
        ctx.globalAlpha = layer.alpha;
        ctx.drawImage(layer.src!.frame, rect.x, rect.y, rect.w, rect.h);
      }
      ctx.globalAlpha = 1;
      shown = layers.map((layer) => layer.src!.url);
      evict();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    raf = requestAnimationFrame(draw);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      clearCache();
      blobs.clear();
    };
  }, [progress, scenes]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    />
  );
}
