"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import { FRAME, type Scene } from "./scenes";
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

const MAX_DPR = 2;
const CONCURRENCY = 6;

async function loadFrame(url: string): Promise<Frame> {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  try {
    return await createImageBitmap(img);
  } catch {
    return img;
  }
}

/** Scene order, idle before transition, so whatever is on screen first loads first. */
function loadOrder(scenes: Scene[]) {
  const urls: string[] = [];
  for (const scene of scenes) {
    if (scene.kind !== "frames") continue;
    urls.push(...scene.idle.frames, ...(scene.transition?.frames ?? []));
  }
  return [...new Set(urls)];
}

function frameSize(frame: Frame) {
  return "naturalWidth" in frame
    ? { width: frame.naturalWidth, height: frame.naturalHeight }
    : { width: frame.width, height: frame.height };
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
    const order = loadOrder(scenes);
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

    // Falls back to the nearest loaded frame of the same sequence while frames stream in.
    const source = (url: string) => {
      const hit = cache.get(url);
      if (hit) return { frame: hit, url };
      const list = sequenceOf.get(url);
      if (!list) return null;
      const at = list.indexOf(url);
      for (let d = 1; d < list.length; d++) {
        for (const i of [at - d, at + d]) {
          const near = list[i] && cache.get(list[i]);
          if (near) return { frame: near, url: list[i] };
        }
      }
      return null;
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
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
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
      const layers = pickLayers(pt, scenes, now / 1000, introElapsed)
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
    };

    const load = async () => {
      let next = 0;
      const worker = async () => {
        while (!cancelled && next < order.length) {
          const url = order[next++];
          try {
            cache.set(url, await loadFrame(url));
          } catch {
            // A missing frame falls back to its neighbours.
          }
        }
      };
      await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    load();
    raf = requestAnimationFrame(draw);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      for (const frame of cache.values()) {
        if ("close" in frame) frame.close();
      }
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
