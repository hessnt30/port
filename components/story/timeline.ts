export const DEFAULT_HOLD = 0.4;
export const HANDOFF = 0.15;
export const IDLE_SETTLE = 0.85;

export type SceneKind = "frames" | "model";

export type SceneTiming = {
  kind: SceneKind;
  hold?: number;
};

export type Phase = "hold" | "transition";

export type StoryPoint = {
  scene: number;
  phase: Phase;
  t: number;
};

export type FrameSpec = {
  width: number;
  height: number;
  focusX: number;
  focusY: number;
};

export const clamp = (v: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function smoothstep(edge0: number, edge1: number, v: number) {
  const t = clamp((v - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

export function easeInOutCubic(t: number) {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Frame-rate independent exponential approach of `current` toward `target`. */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Maps story progress `p` (0..scenes.length) to the active scene and where we
 * are inside it. The last scene has nothing to transition into, so its whole
 * slice is a hold.
 */
export function resolve(p: number, scenes: readonly SceneTiming[]): StoryPoint {
  const last = scenes.length - 1;
  const scene = clamp(Math.floor(p), 0, last);
  const local = clamp(p - scene);
  const hold = scene === last ? 1 : (scenes[scene].hold ?? DEFAULT_HOLD);

  return local < hold
    ? { scene, phase: "hold", t: local / hold }
    : { scene, phase: "transition", t: (local - hold) / (1 - hold) };
}

/** Idle ping-pong: 0,1,...,n-1,n-2,...,1,0 (n=2 bounces between two photos). */
export function pingPong(timeSec: number, fps: number, n: number) {
  if (n < 2) return 0;
  const k = Math.floor(timeSec * fps) % (2 * n - 2);
  return k < n ? k : 2 * n - 2 - k;
}

/** Idle loop in filename order: 0,1,...,n-1,0,1,... */
export function loopFrames(timeSec: number, fps: number, n: number) {
  if (n < 2) return 0;
  return Math.floor(timeSec * fps) % n;
}

/**
 * Play every frame once, then loop from `loopFrom` through `loopTo`.
 * Both bounds are 0-based and inclusive. `loopTo` defaults to the last frame.
 */
export function introThenLoop(
  timeSec: number,
  fps: number,
  n: number,
  loopFrom: number,
  loopTo = n - 1,
) {
  if (n < 2) return 0;
  const introFrames = n;
  const step = Math.floor(timeSec * fps);
  if (step < introFrames) return step;
  const start = clamp(loopFrom, 0, n - 1);
  const end = clamp(loopTo, start, n - 1);
  const loopCount = end - start + 1;
  return start + loopFrames(timeSec - introFrames / fps, fps, loopCount);
}

/** How visible the photo canvas and the 3D layer are at a given point. */
export function stageLayers(pt: StoryPoint, scenes: readonly SceneTiming[]) {
  const current = scenes[pt.scene];
  const next = scenes[pt.scene + 1];

  if (current.kind === "frames") {
    if (pt.phase === "transition" && next?.kind === "model") {
      const s = smoothstep(1 - HANDOFF, 1, pt.t);
      return { canvas: 1 - s, model: s };
    }
    return { canvas: 1, model: 0 };
  }

  if (pt.phase === "transition" && next?.kind === "frames") {
    const s = smoothstep(0.4, 1, pt.t);
    return { canvas: s, model: 1 - s };
  }
  return { canvas: 0, model: 1 };
}

/** Intro text fades in through the hold and out as the transition starts. */
export function copyVisibility(index: number, pt: StoryPoint) {
  if (pt.scene !== index) return 0;
  if (pt.phase === "hold") return index === 0 ? 1 : smoothstep(0, 0.3, pt.t);
  return 1 - smoothstep(0, 0.25, pt.t);
}

function placeRect(
  frame: FrameSpec,
  width: number,
  height: number,
  scale: number,
) {
  const w = frame.width * scale;
  const h = frame.height * scale;
  return {
    x: (width - w) * frame.focusX,
    y: (height - h) * frame.focusY,
    w,
    h,
    scale,
  };
}

/** `object-fit: cover` + `object-position: focusX focusY` placement of a frame. */
export function coverRect(frame: FrameSpec, width: number, height: number) {
  return placeRect(
    frame,
    width,
    height,
    Math.max(width / frame.width, height / frame.height),
  );
}

/** `object-fit: contain` placement, used for tall cutout photos. */
export function containRect(frame: FrameSpec, width: number, height: number) {
  return placeRect(
    frame,
    width,
    height,
    Math.min(width / frame.width, height / frame.height),
  );
}
