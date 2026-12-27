"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import FrameCanvas from "./FrameCanvas";
import SceneCopy from "./SceneCopy";
import StoryFallback from "./StoryFallback";
import { SLICE_VH, scenes } from "./scenes";
import { resolve, smoothstep, stageLayers } from "./timeline";

const ModelScene = dynamic(() => import("./ModelScene"), { ssr: false });

const modelIndex = scenes.findIndex((scene) => scene.kind === "model");

export default function ScrollStory() {
  const reduceMotion = useReducedMotion();
  return reduceMotion ? <StoryFallback scenes={scenes} /> : <AnimatedStory />;
}

function AnimatedStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothed = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
    restDelta: 0.0001,
  });
  const progress = useTransform(smoothed, (v) => v * scenes.length);

  const canvasOpacity = useTransform(
    progress,
    (p) => stageLayers(resolve(p, scenes), scenes).canvas,
  );
  const modelOpacity = useTransform(
    progress,
    (p) => stageLayers(resolve(p, scenes), scenes).model,
  );
  const hintOpacity = useTransform(progress, (p) => 1 - smoothstep(0, 0.12, p));

  // Mount the 3D scene once the visitor gets close, and only render it while it can be seen.
  const [modelMounted, setModelMounted] = useState(false);
  const [modelActive, setModelActive] = useState(false);
  const syncModel = useCallback((p: number) => {
    if (modelIndex < 0) return;
    if (p > modelIndex - 1.5) setModelMounted(true);
    setModelActive(p > modelIndex - 0.6 && p < modelIndex + 1.05);
  }, []);
  useMotionValueEvent(progress, "change", syncModel);
  useEffect(() => {
    // Covers reloads that restore a scroll position past the start.
    const raf = requestAnimationFrame(() => syncModel(progress.get()));
    return () => cancelAnimationFrame(raf);
  }, [progress, syncModel]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative"
      style={{ height: `${scenes.length * SLICE_VH + 100}svh` }}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1.5 bg-primary md:w-2"
        />

        <motion.div className="absolute inset-0" style={{ opacity: canvasOpacity }}>
          <FrameCanvas progress={progress} scenes={scenes} />
        </motion.div>

        {modelMounted && modelIndex >= 0 && (
          <motion.div
            className="pointer-events-none absolute inset-0"
            style={{ opacity: modelOpacity }}
          >
            <ModelScene
              progress={progress}
              scenes={scenes}
              modelIndex={modelIndex}
              active={modelActive}
            />
          </motion.div>
        )}

        <SceneCopy progress={progress} scenes={scenes} />

        <motion.div
          aria-hidden="true"
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute right-8 bottom-8 z-10 hidden flex-col items-center gap-3 text-[11px] tracking-[0.25em] text-secondary uppercase md:flex"
        >
          Scroll
          <span className="story-scroll-hint block h-10 w-px bg-secondary/50" />
        </motion.div>
      </div>
    </section>
  );
}
