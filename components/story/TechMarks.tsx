"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { lerp, smoothstep } from "./timeline";

const marks = [
  {
    name: "React",
    src: "/tech/react.svg",
    className:
      "bottom-[52%] left-[4%] w-[4.4rem] md:top-[14%] md:bottom-auto md:left-[32%] md:w-[8.5rem]",
    rotate: -10,
    from: { x: -70, y: 22 },
  },
  {
    name: "TypeScript",
    src: "/tech/typescript.svg",
    className:
      "bottom-[44%] left-[9%] w-[3.9rem] md:top-[22%] md:bottom-auto md:left-[45%] md:w-[7.25rem]",
    rotate: 8,
    from: { x: 64, y: 16 },
  },
  {
    name: "PostgreSQL",
    src: "/tech/postgresql.svg",
    className:
      "bottom-[36%] left-[3%] w-[4.1rem] md:top-[38%] md:bottom-auto md:left-[33%] md:w-[7.75rem]",
    rotate: -6,
    from: { x: -48, y: 28 },
  },
  {
    name: "Docker",
    src: "/tech/docker.svg",
    className:
      "bottom-[28%] left-[8%] w-[4.6rem] md:top-[42%] md:bottom-auto md:left-[46%] md:w-[9rem]",
    rotate: 7,
    from: { x: 58, y: 26 },
  },
] as const;

function marksOpacity(p: number) {
  return smoothstep(3.88, 4.16, p);
}

function enterAmount(p: number) {
  return smoothstep(3.9, 4.2, p);
}

function TechMark({
  mark,
  progress,
  index,
}: {
  mark: (typeof marks)[number];
  progress: MotionValue<number>;
  index: number;
}) {
  const x = useTransform(progress, (p) => lerp(mark.from.x, 0, enterAmount(p)));
  const y = useTransform(progress, (p) => lerp(mark.from.y, 0, enterAmount(p)));
  const rotate = useTransform(progress, (p) =>
    lerp(mark.rotate * 1.8, mark.rotate, enterAmount(p)),
  );

  return (
    <motion.div
      style={{ x, y, rotate }}
      className={`absolute ${mark.className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={mark.src}
        alt=""
        className={`w-full drop-shadow-[0_16px_26px_rgba(0,0,0,0.16)] ${
          index % 2 === 1 ? "team-mark-float-delayed" : "team-mark-float"
        }`}
      />
    </motion.div>
  );
}

export default function TechMarks({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, marksOpacity);

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-[6]"
    >
      {marks.map((mark, index) => (
        <TechMark
          key={mark.name}
          mark={mark}
          progress={progress}
          index={index}
        />
      ))}
    </motion.div>
  );
}

export function TechMarksStatic() {
  return (
    <div aria-hidden="true" className="mt-8 flex flex-wrap items-end gap-4">
      {marks.map((mark, index) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={mark.name}
          src={mark.src}
          alt=""
          className={`w-14 drop-shadow-[0_12px_18px_rgba(0,0,0,0.14)] ${
            index % 2 === 1 ? "rotate-6" : "-rotate-6"
          }`}
        />
      ))}
    </div>
  );
}
