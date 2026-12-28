import Image from "next/image";

export type ProjectPreviewKind = "qr" | "pihero" | "blockops" | "fantasy";

const piheroNotes = [
  { lane: 0, delay: "-0.2s", color: "#34d399" },
  { lane: 1, delay: "-0.9s", color: "#f87171" },
  { lane: 2, delay: "-1.5s", color: "#fbbf24" },
  { lane: 3, delay: "-0.5s", color: "#60a5fa" },
  { lane: 0, delay: "-1.8s", color: "#34d399" },
  { lane: 2, delay: "-0.4s", color: "#fbbf24" },
  { lane: 1, delay: "-2.1s", color: "#f87171" },
  { lane: 3, delay: "-1.2s", color: "#60a5fa" },
] as const;

const blockColors = [
  "#5b8c3e",
  "#7a7a7a",
  "#8b5a2b",
  "#3d6b32",
  "#6b6b6b",
  "#4f7d38",
  "#9a9a9a",
  "#6f4a28",
  "#2f5a28",
];

export default function ProjectPreview({
  kind,
  image,
  imageAlt,
}: {
  kind: ProjectPreviewKind;
  image?: string;
  imageAlt?: string;
}) {
  if (kind === "qr" && image) {
    return (
      <span className="relative block h-full overflow-hidden bg-[#f3f4f6]">
        <Image
          src={image}
          alt={imageAlt ?? ""}
          fill
          sizes="(min-width: 768px) 34rem, 100vw"
          className="object-cover object-center transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
        />
      </span>
    );
  }

  if (kind === "pihero") {
    return (
      <span
        aria-hidden="true"
        className="relative block h-full overflow-hidden bg-[#14091f]"
      >
        <span className="absolute inset-x-[12%] top-0 bottom-0 grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((lane) => (
            <span
              key={lane}
              className="relative overflow-hidden rounded-b-xl bg-white/5"
            >
              <span className="absolute inset-x-1 bottom-3 h-2 rounded-full bg-white/25" />
            </span>
          ))}
        </span>
        {piheroNotes.map((note, index) => (
          <span
            key={`${note.lane}-${index}`}
            className="project-note absolute h-5 w-[15%] rounded-full shadow-[0_0_18px_currentColor]"
            style={{
              left: `${14 + note.lane * 18.5}%`,
              background: note.color,
              color: note.color,
              animationDelay: note.delay,
            }}
          />
        ))}
      </span>
    );
  }

  if (kind === "blockops") {
    return (
      <span
        aria-hidden="true"
        className="relative flex h-full items-center justify-center overflow-hidden bg-[#1b2418]"
      >
        <span className="grid grid-cols-3 gap-2">
          {blockColors.map((color, index) => (
            <span
              key={color + index}
              className="project-block size-11 rounded-[5px] shadow-[inset_-4px_-4px_0_rgba(0,0,0,0.25),inset_4px_4px_0_rgba(255,255,255,0.18)] md:size-14"
              style={{
                background: color,
                animationDelay: `${index * 0.12}s`,
              }}
            />
          ))}
        </span>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="relative block h-full overflow-hidden bg-[#1d5c34]"
    >
      <span className="absolute inset-4 rounded-xl border border-white/25" />
      <span className="absolute top-4 bottom-4 left-1/2 w-px bg-white/25" />
      <span className="absolute top-1/2 left-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25" />
      <span className="project-trade absolute top-[26%] left-[16%] rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1d5c34] shadow-lg">
        WR
      </span>
      <span className="project-trade-delayed absolute right-[16%] bottom-[24%] rounded-xl bg-[#f4d35e] px-4 py-2.5 text-sm font-semibold text-[#1d3b24] shadow-lg">
        RB
      </span>
    </span>
  );
}
