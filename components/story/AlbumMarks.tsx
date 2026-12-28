"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { lerp, smoothstep } from "./timeline";

const albums = [
  {
    title: "Floral Green",
    artist: "Title Fight",
    src: "/title_fight.jpg",
    href: "https://open.spotify.com/album/1sZsY3CrPE6z1xlOKzQs2X?si=B8nBc93mRE6S-MRg5_MZtg",
    className:
      "bottom-[50%] left-[3%] w-[4.75rem] md:top-[13%] md:bottom-auto md:left-[32%] md:w-[11.5rem]",
    rotate: -8,
    from: { x: -64, y: 24 },
  },
  {
    title: "The Dark Side of the Moon",
    artist: "Pink Floyd",
    src: "/pink_floyd.jpg",
    href: "https://open.spotify.com/album/4LH4d3cOWNNsVw41Gqt2kv?si=IKitDN8xQkiN3E82koILOA",
    className:
      "bottom-[42%] left-[7%] w-[4.5rem] md:top-[24%] md:bottom-auto md:left-[44%] md:w-[10.5rem]",
    rotate: 7,
    from: { x: 70, y: 18 },
  },
  {
    title: "Fair Do's",
    artist: "Pennines",
    src: "/pennines.jpg",
    href: "https://open.spotify.com/album/6cUhMMDBBYYoWr2Jz7xGCV?si=hw37Oz6ZQAyXDHjO5Yc_nA",
    className:
      "bottom-[34%] left-[3%] w-[4.25rem] md:top-[38%] md:bottom-auto md:left-[34%] md:w-[9.75rem]",
    rotate: -4,
    from: { x: -40, y: 32 },
  },
] as const;

function albumsOpacity(p: number) {
  const enter = smoothstep(2.88, 3.14, p);
  const exit = 1 - smoothstep(3.38, 3.68, p);
  return enter * exit;
}

function enterAmount(p: number) {
  return smoothstep(2.9, 3.18, p);
}

function exitAmount(p: number) {
  return smoothstep(3.38, 3.7, p);
}

function AlbumLink({
  album,
  progress,
  index,
}: {
  album: (typeof albums)[number];
  progress: MotionValue<number>;
  index: number;
}) {
  const x = useTransform(progress, (p) =>
    lerp(album.from.x, 0, enterAmount(p)) + lerp(0, album.from.x * 0.4, exitAmount(p)),
  );
  const y = useTransform(progress, (p) =>
    lerp(album.from.y, 0, enterAmount(p)) + lerp(0, album.from.y * 0.5, exitAmount(p)),
  );
  const rotate = useTransform(progress, (p) =>
    lerp(album.rotate * 1.8, album.rotate, enterAmount(p)),
  );

  return (
    <motion.a
      href={album.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${album.artist}, ${album.title} on Spotify`}
      style={{ x, y, rotate }}
      className={`group absolute ${album.className}`}
    >
      <span
        className={`relative block ${
          index === 1 ? "team-mark-float-delayed" : "team-mark-float"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={album.src}
          alt=""
          className="w-full rounded-md shadow-[0_16px_30px_rgba(0,0,0,0.18)] transition-transform duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.04]"
        />
        <span className="pointer-events-none absolute inset-x-2 bottom-2 rounded-full bg-black/75 px-2 py-1 text-center text-[10px] font-medium tracking-wide text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:text-xs">
          Listen on Spotify
        </span>
      </span>
    </motion.a>
  );
}

export default function AlbumMarks({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, albumsOpacity);
  const pointerEvents = useTransform(opacity, (value) =>
    value > 0.55 ? "auto" : "none",
  );
  const labelY = useTransform(progress, (p) =>
    lerp(16, 0, enterAmount(p)) + lerp(0, -10, exitAmount(p)),
  );

  return (
    <motion.div
      style={{ opacity, pointerEvents }}
      className="absolute inset-0 z-[7]"
    >
      <motion.p
        style={{ y: labelY }}
        className="pointer-events-none absolute bottom-[64%] left-[3%] max-w-[6.75rem] text-[10px] leading-tight tracking-[0.14em] text-secondary uppercase md:top-[8.5%] md:bottom-auto md:left-[32%] md:max-w-none md:text-[13px] md:leading-normal md:tracking-[0.18em]"
      >
        My favorite
        <br className="md:hidden" /> albums
      </motion.p>
      {albums.map((album, index) => (
        <AlbumLink
          key={album.href}
          album={album}
          progress={progress}
          index={index}
        />
      ))}
    </motion.div>
  );
}

export function AlbumMarksStatic() {
  return (
    <div className="mt-8">
      <p className="mb-3 text-[13px] tracking-[0.18em] text-secondary uppercase">
        My favorite albums
      </p>
      <div className="flex flex-wrap items-end gap-3">
        {albums.map((album) => (
          <a
            key={album.href}
            href={album.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${album.artist}, ${album.title} on Spotify`}
            className="group relative block w-24"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={album.src}
              alt=""
              className="w-full rounded-md shadow-[0_12px_20px_rgba(0,0,0,0.16)]"
            />
            <span className="pointer-events-none absolute inset-x-1 bottom-1 rounded-full bg-black/75 px-1.5 py-0.5 text-center text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Spotify
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
