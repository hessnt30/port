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
import AlbumMarks from "./AlbumMarks";
import TeamMarks from "./TeamMarks";
import TechMarks from "./TechMarks";
import { SLICE_VH, scenes } from "./scenes";
import { resolve, stageLayers } from "./timeline";

const ModelScene = dynamic(() => import("./ModelScene"), { ssr: false });

const modelIndex = scenes.findIndex((scene) => scene.kind === "model");
const HINT_IDLE_MS = 3500;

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
  const [hintOn, setHintOn] = useState(true);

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

  useEffect(() => {
    let lastMove = performance.now();
    let frame = 0;

    const markMove = () => {
      lastMove = performance.now();
    };

    const syncHint = () => {
      const raw = scrollYProgress.get();
      const p = raw * scenes.length;
      const pt = resolve(Math.min(p, scenes.length - 0.0001), scenes);
      const atStart = raw < 0.02;
      const idle = performance.now() - lastMove > HINT_IDLE_MS;
      const next = atStart || pt.phase === "transition" || idle;
      setHintOn((current) => (current === next ? current : next));
      frame = requestAnimationFrame(syncHint);
    };

    window.addEventListener("scroll", markMove, { passive: true });
    frame = requestAnimationFrame(syncHint);
    return () => {
      window.removeEventListener("scroll", markMove);
      cancelAnimationFrame(frame);
    };
  }, [scrollYProgress]);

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

        <TeamMarks progress={progress} />
        <AlbumMarks progress={progress} />
        <TechMarks progress={progress} />

        <SceneCopy progress={progress} scenes={scenes} />

        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: hintOn ? 1 : 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="pointer-events-none absolute right-5 bottom-[46%] z-10 flex flex-col items-center gap-2 text-[11px] tracking-[0.25em] text-secondary uppercase md:right-8 md:bottom-8 md:gap-3"
        >
          Scroll
          <span className="story-scroll-hint block h-10 w-px bg-secondary/50" />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1 bg-secondary/25"
        >
          <motion.div
            className="h-full origin-left bg-primary"
            style={{ scaleX: scrollYProgress }}
          />
          {scenes.slice(1).map((scene, index) => (
            <span
              key={scene.id}
              className="absolute top-0 h-full w-px bg-background"
              style={{ left: `${((index + 1) / scenes.length) * 100}%` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
