"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { lerp, smoothstep } from "./timeline";

const RAVENS = "/Ravens.png";
const VT = "/VT.png";

function marksOpacity(p: number) {
  const enter = smoothstep(0.9, 1.16, p);
  const exit = 1 - smoothstep(1.38, 1.68, p);
  return enter * exit;
}

function enterAmount(p: number) {
  return smoothstep(0.92, 1.2, p);
}

function exitAmount(p: number) {
  return smoothstep(1.38, 1.7, p);
}

export default function TeamMarks({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, marksOpacity);
  const ravensX = useTransform(progress, (p) =>
    lerp(-72, 0, enterAmount(p)) + lerp(0, -36, exitAmount(p)),
  );
  const ravensY = useTransform(progress, (p) =>
    lerp(28, 0, enterAmount(p)) + lerp(0, -24, exitAmount(p)),
  );
  const ravensRotate = useTransform(progress, (p) =>
    lerp(-16, -8, enterAmount(p)) + lerp(0, -6, exitAmount(p)),
  );
  const vtX = useTransform(progress, (p) =>
    lerp(80, 0, enterAmount(p)) + lerp(0, 42, exitAmount(p)),
  );
  const vtY = useTransform(progress, (p) =>
    lerp(36, 0, enterAmount(p)) + lerp(0, 28, exitAmount(p)),
  );
  const vtRotate = useTransform(progress, (p) =>
    lerp(18, 9, enterAmount(p)) + lerp(0, 7, exitAmount(p)),
  );

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-[6]"
    >
      <motion.div
        style={{ x: ravensX, y: ravensY, rotate: ravensRotate }}
        className="absolute bottom-[46%] left-[5%] w-[5.25rem] md:top-[14%] md:bottom-auto md:left-[31%] md:w-[26rem]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={RAVENS}
          alt=""
          className="team-mark-float w-full drop-shadow-[0_18px_28px_rgba(36,19,95,0.22)]"
        />
      </motion.div>
      <motion.div
        style={{ x: vtX, y: vtY, rotate: vtRotate }}
        className="absolute bottom-[37%] left-[8%] w-[4.35rem] md:top-[36%] md:bottom-auto md:left-[45%] md:w-[18rem]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={VT}
          alt=""
          className="team-mark-float-delayed w-full drop-shadow-[0_16px_24px_rgba(99,0,49,0.2)]"
        />
      </motion.div>
    </motion.div>
  );
}

export function TeamMarksStatic() {
  return (
    <div aria-hidden="true" className="mt-8 flex items-end gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={RAVENS}
        alt=""
        className="w-28 -rotate-6 drop-shadow-[0_12px_18px_rgba(36,19,95,0.18)]"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={VT}
        alt=""
        className="mb-1 w-20 rotate-6 drop-shadow-[0_12px_18px_rgba(99,0,49,0.16)]"
      />
    </div>
  );
}
