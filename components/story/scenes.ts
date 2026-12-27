import type { FrameSpec, SceneTiming } from "./timeline";

export type SceneText = {
  eyebrow?: string;
  title: string;
  body: string;
  link?: { href: string; label: string };
  avatar?: string;
};

type BaseScene = SceneTiming & {
  id: string;
  copy: SceneText;
  /** Still image for the reduced-motion layout. */
  poster?: string;
};

export type FramesScene = BaseScene & {
  kind: "frames";
  idle: { frames: string[]; fps: number; crossfade?: boolean };
  /** Scrubbed by scroll into the next scene. */
  transition?: {
    frames: string[];
    /** Where the last frame's object sits (frame-relative 0..1, r = radius / frame height), for the 3D hand-off. */
    handoff?: { x: number; y: number; r: number };
  };
};

export type ModelScene = BaseScene & {
  kind: "model";
  /** GLB with each part as a separate top-level node. Omit to use the built-in placeholder model. */
  url?: string;
};

export type Scene = FramesScene | ModelScene;

/** Every photo frame shares one size and crop focus (object-position). */
export const FRAME: FrameSpec = {
  width: 1280,
  height: 720,
  focusX: 0.625,
  focusY: 0.5,
};

/** Scroll distance per scene, in viewport heights. */
export const SLICE_VH = 150;

function seq(dir: string, count: number, ext = "svg") {
  return Array.from(
    { length: count },
    (_, i) => `/story/${dir}/${String(i + 1).padStart(3, "0")}.${ext}`,
  );
}

export const scenes: Scene[] = [
  {
    id: "hello",
    kind: "frames",
    idle: { frames: seq("placeholder/wave", 3), fps: 5 },
    transition: { frames: seq("placeholder/catch", 36) },
    copy: {
      eyebrow: "Hi, I'm",
      title: "Nick Hess",
      body: "I build clean, thoughtful things for the web, and I'm rarely sitting still. Scroll to see what I'm into.",
      link: { href: "#contact", label: "Say hello" },
      avatar: "/selfie.jpg",
    },
  },
  {
    id: "football",
    kind: "frames",
    idle: { frames: seq("placeholder/hold", 2), fps: 1.6, crossfade: true },
    transition: {
      frames: seq("placeholder/throw", 40),
      handoff: { x: 760 / 1280, y: 300 / 720, r: 90 / 720 },
    },
    copy: {
      title: "Football, every day.",
      body: "Football is my favorite way to switch off. I liked it enough to build an app around it.",
      link: { href: "#projects", label: "See my football app" },
    },
  },
  {
    id: "design",
    kind: "model",
    hold: 0.6,
    copy: {
      title: "Modeled, printed, taken apart.",
      body: "I design parts in CAD and print them. Here's one of mine, exploded so you can see how it fits together.",
      link: { href: "#projects", label: "Explore the 3D repo" },
    },
  },
  {
    id: "music",
    kind: "frames",
    idle: { frames: seq("placeholder/guitar", 4), fps: 5 },
    transition: { frames: seq("placeholder/music", 40) },
    copy: {
      title: "Guitar, drums, and songs.",
      body: "I play guitar and drums, and I like writing and recording songs.",
      link: { href: "#projects", label: "Listen to what I've made" },
    },
  },
  {
    id: "code",
    kind: "frames",
    idle: { frames: seq("placeholder/code", 4), fps: 6 },
    copy: {
      title: "I build for the web.",
      body: "Everything ties back to building things people enjoy using, this site included.",
      link: { href: "#projects", label: "See projects" },
    },
  },
];
