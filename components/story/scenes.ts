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
  idle: {
    frames: string[];
    fps: number;
    crossfade?: boolean;
    /** Play every frame once, then loop from this 0-based index. */
    introLoopFrom?: number;
    /** Last 0-based idle frame in the loop. Defaults to the last idle frame. */
    introLoopTo?: number;
    /** Frame to ease toward before the transition. Defaults to the first idle frame. */
    settleTo?: string;
    /** When false, the idle clip keeps playing until the scroll transition starts. */
    settle?: boolean;
  };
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

/** Lower-resolution copy of a story frame, used on phones. */
export function smallFrame(url: string) {
  return url.replace("/story/web/lg/", "/story/web/sm/");
}

function finalFrames(dir: string, count: number) {
  return Array.from(
    { length: count },
    (_, i) => `/story/web/lg/${dir}/${i + 1}.webp`,
  );
}

export const scenes: Scene[] = [
  {
    id: "hello",
    kind: "frames",
    idle: {
      frames: [
        "/story/web/lg/wave/1.webp",
        "/story/web/lg/wave/2.webp",
        "/story/web/lg/wave/3.webp",
      ],
      fps: 5,
    },
    transition: {
      frames: finalFrames("catch", 19),
    },
    copy: {
      eyebrow: "Hi, I'm",
      title: "Nick Hess",
      body: "I build clean, thoughtful things for the web, and I'm rarely sitting still. Scroll to see what I'm into.",
      link: { href: "#contact", label: "Say hello" },
      // avatar: "/selfie.jpg",
    },
  },
  {
    id: "football",
    kind: "frames",
    idle: {
      frames: ["/story/web/lg/hold/1.webp", "/story/web/lg/hold/2.webp"],
      fps: 1.6,
    },
    transition: {
      frames: finalFrames("throw", 21),
    },
    copy: {
      title: "Football, every day.",
      body: "Football is one of my favorite ways to switch off. I liked it enough to build an app around it.",
      link: { href: "#projects", label: "See my fantasy football trade analyzer" },
    },
  },
  {
    id: "design",
    kind: "model",
    hold: 0.6,
    copy: {
      title: "Modeled, printed, taken apart.",
      body: "I design parts in CAD and print them. Here's one of mine, exploded so you can see how it fits together.",
      link: { href: "#projects", label: "Explore my favorite 3D parts" },
    },
  },
  {
    id: "music",
    kind: "frames",
    idle: {
      frames: finalFrames("guitar", 25),
      fps: 10,
      introLoopFrom: 9,
      introLoopTo: 22,
      settle: false,
    },
    transition: {
      frames: Array.from(
        { length: 10 },
        (_, i) => `/story/web/lg/guitar/${10 - i}.webp`,
      ),
    },
    copy: {
      title: "Guitar, drums, and songs.",
      body: "I play guitar and drums, and I like writing and recording songs.",
      link: { href: "#projects", label: "Check out PiHero" },
    },
  },
  {
    id: "code",
    kind: "frames",
    idle: { frames: finalFrames("code", 7), fps: 2 },
    copy: {
      title: "I build for the web.",
      body: "Everything ties back to building things people enjoy using, this site included.",
      link: { href: "#projects", label: "See projects" },
    },
  },
];
