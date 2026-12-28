"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { Scene } from "./scenes";
import { copyVisibility, resolve } from "./timeline";

function CopyBlock({
  scene,
  index,
  scenes,
  progress,
}: {
  scene: Scene;
  index: number;
  scenes: Scene[];
  progress: MotionValue<number>;
}) {
  const visibility = useTransform(progress, (p) =>
    copyVisibility(index, resolve(p, scenes)),
  );
  const y = useTransform(visibility, (v) => (1 - v) * 18);
  const pointerEvents = useTransform(visibility, (v) => (v > 0.6 ? "auto" : "none"));
  const hidden = useTransform(visibility, (v) => (v < 0.01 ? "hidden" : "visible"));
  const { copy } = scene;

  return (
    <motion.div
      style={{ opacity: visibility, y, pointerEvents, visibility: hidden }}
      className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background via-background/85 to-transparent px-8 pt-24 pb-12 sm:px-12 md:bg-none md:px-16 md:pb-14 lg:pb-20"
    >
      <div className={index === 0 ? "home-hero-copy max-w-xl" : "max-w-xl"}>
        {copy.avatar && (
          <Image
            src={copy.avatar}
            alt="Nick Hess"
            width={96}
            height={96}
            priority
            className="mb-6 size-16 rounded-full object-cover object-top md:size-20"
          />
        )}
        {copy.eyebrow && (
          <p className="mb-3 text-[13px] tracking-[0.18em] text-secondary uppercase">
            {copy.eyebrow}
          </p>
        )}
        {index === 0 ? (
          <h1 className="text-5xl font-semibold tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl">
            {copy.title}
          </h1>
        ) : (
          <h2 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            {copy.title}
          </h2>
        )}
        <p className="mt-5 max-w-md text-lg leading-relaxed text-secondary md:text-xl">
          {copy.body}
        </p>
        {copy.link && (
          <a
            href={copy.link.href}
            className="mt-7 inline-flex items-center gap-2 text-base font-medium text-primary transition-opacity hover:opacity-70"
          >
            {copy.link.label}
            <span aria-hidden="true">&rarr;</span>
          </a>
        )}
      </div>
    </motion.div>
  );
}

export default function SceneCopy({
  progress,
  scenes,
}: {
  progress: MotionValue<number>;
  scenes: Scene[];
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {scenes.map((scene, index) => (
        <CopyBlock
          key={scene.id}
          scene={scene}
          index={index}
          scenes={scenes}
          progress={progress}
        />
      ))}
    </div>
  );
}
