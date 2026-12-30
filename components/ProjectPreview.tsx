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

const blockopsPlayers = [
  { name: "Steve", time: "1h 24m", initial: "S", style: "bg-emerald-100 text-emerald-800" },
  { name: "Alex", time: "42m", initial: "A", style: "bg-amber-100 text-amber-800" },
  { name: "MossyMiner", time: "8m", initial: "M", style: "bg-sky-100 text-sky-800" },
] as const;

const blockopsLogs = [
  { time: "18:02:11", level: "INFO", msg: 'Done (4.812s)! For help, type "help"' },
  { time: "18:05:40", level: "INFO", msg: "Steve joined the game" },
  { time: "18:47:03", level: "INFO", msg: "Alex joined the game" },
  { time: "19:12:26", level: "WARN", msg: "Can't keep up! Is the server overloaded?" },
  { time: "19:21:58", level: "INFO", msg: "MossyMiner joined the game" },
  { time: "19:24:10", level: "INFO", msg: "<Alex> anyone have spare iron?" },
] as const;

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
        className="relative flex h-full items-center justify-center overflow-hidden bg-[#f3efe4] px-2.5 py-2 md:px-4 md:py-3"
      >
        <span className="flex h-full w-full max-w-[30rem] flex-col overflow-hidden rounded-xl border border-[#d9d0c0] bg-[#fffcf6] text-[#243028] shadow-[0_14px_32px_rgba(36,48,40,0.14)] transition-transform duration-500 motion-safe:group-hover:scale-[1.03]">
          <span className="flex items-center justify-between gap-2 border-b border-[#d9d0c0] bg-[#fffcf6] px-2.5 py-1.5 md:px-3">
            <span className="flex min-w-0 items-center gap-1.5">
              <Image
                src="/projects/blockops-icon.png"
                alt=""
                width={18}
                height={18}
                className="size-4 rounded-[3px] md:size-[18px]"
              />
              <span className="truncate text-[11px] font-semibold tracking-tight md:text-xs">
                BlockOps
              </span>
              <span className="project-blockops-online rounded-full bg-emerald-100 px-1.5 py-px text-[8px] font-semibold tracking-wide text-emerald-800 ring-1 ring-emerald-300 md:text-[9px]">
                ONLINE
              </span>
            </span>
            <span className="hidden text-right leading-tight sm:block">
              <span className="block text-[10px] font-medium">admin</span>
              <span className="block text-[8px] uppercase tracking-wider text-[#5d6b63]">
                Admin
              </span>
            </span>
          </span>

          <span className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-1.5 p-1.5 md:gap-2 md:p-2">
            <span className="flex min-h-0 min-w-0 flex-col gap-1.5">
              <span className="rounded-lg border border-[#d9d0c0] bg-[#fffcf6] p-1.5 md:p-2">
                <span className="hidden text-[8px] font-semibold uppercase tracking-[0.16em] text-[#5d6b63] md:block md:text-[9px]">
                  Server information
                </span>
                <span className="mt-1.5 grid grid-cols-2 gap-1">
                  <span className="rounded-md border border-[#d9d0c0]/80 bg-white px-1.5 py-1">
                    <span className="block text-[8px] text-[#5d6b63]">Minecraft</span>
                    <span className="block truncate text-[9px] font-semibold md:text-[10px]">
                      <span className="md:hidden">Online</span>
                      <span className="hidden md:inline">Responding</span>
                    </span>
                  </span>
                  <span className="rounded-md border border-[#d9d0c0]/80 bg-white px-1.5 py-1">
                    <span className="block text-[8px] text-[#5d6b63]">Docker</span>
                    <span className="block truncate text-[9px] font-semibold md:text-[10px]">
                      Running
                    </span>
                  </span>
                </span>
                <span className="mt-1.5 flex items-baseline justify-between rounded-md border border-[#d9d0c0]/80 bg-white px-1.5 py-1 md:hidden">
                  <span className="text-[8px] text-[#5d6b63]">Players</span>
                  <span className="text-[10px] font-semibold tabular-nums">
                    3 <span className="font-normal text-[#5d6b63]">/ 10</span>
                  </span>
                </span>
                <span className="mt-1 hidden grid-cols-3 overflow-hidden rounded-md border border-[#d9d0c0]/80 bg-[#d9d0c0]/70 md:grid">
                  <span className="bg-white px-1 py-1">
                    <span className="block text-[8px] text-[#5d6b63]">Players</span>
                    <span className="block text-[10px] font-semibold tabular-nums md:text-[11px]">
                      3 <span className="font-normal text-[#5d6b63]">/ 10</span>
                    </span>
                  </span>
                  <span className="bg-white px-1 py-1">
                    <span className="block text-[8px] text-[#5d6b63]">Uptime</span>
                    <span className="block text-[10px] font-semibold tabular-nums md:text-[11px]">
                      1h 27m
                    </span>
                  </span>
                  <span className="bg-white px-1 py-1">
                    <span className="block text-[8px] text-[#5d6b63]">Latency</span>
                    <span className="block text-[10px] font-semibold tabular-nums md:text-[11px]">
                      3 <span className="font-normal text-[#5d6b63]">ms</span>
                    </span>
                  </span>
                </span>
                <span className="mt-1.5 hidden md:block">
                  <span className="block text-[8px] font-semibold uppercase tracking-[0.16em] text-[#5d6b63] md:text-[9px]">
                    Online players
                  </span>
                  <span className="mt-1 grid gap-0.5">
                    {blockopsPlayers.map((player) => (
                      <span
                        key={player.name}
                        className="flex items-center gap-1.5 rounded-md border border-[#d9d0c0]/70 bg-white px-1.5 py-0.5"
                      >
                        <span
                          className={`flex size-4 items-center justify-center rounded text-[8px] font-semibold ${player.style}`}
                        >
                          {player.initial}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[10px] font-medium">
                          {player.name}
                        </span>
                        <span className="text-[9px] tabular-nums text-[#5d6b63]">
                          {player.time}
                        </span>
                      </span>
                    ))}
                  </span>
                </span>
              </span>
              <span className="hidden rounded-lg border border-[#d9d0c0] bg-[#fffcf6] p-1.5 md:block md:p-2">
                <span className="block text-[8px] font-semibold uppercase tracking-[0.16em] text-[#5d6b63] md:text-[9px]">
                  Controls
                </span>
                <span className="mt-1.5 grid grid-cols-3 gap-1">
                  <span className="rounded-md bg-[#2f6b45] px-1 py-1 text-center text-[9px] font-medium text-white">
                    Start
                  </span>
                  <span className="rounded-md border border-[#d9d0c0] px-1 py-1 text-center text-[9px] font-medium">
                    Stop
                  </span>
                  <span className="rounded-md border border-[#d9d0c0] px-1 py-1 text-center text-[9px] font-medium">
                    Restart
                  </span>
                </span>
              </span>
            </span>

            <span className="flex min-h-0 min-w-0 flex-col rounded-lg border border-[#d9d0c0] bg-[#fffcf6] p-1.5 md:p-2">
              <span className="mb-1.5 flex items-center justify-between gap-1">
                <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#5d6b63] md:text-[9px]">
                  Logs
                </span>
                <span className="flex rounded-md border border-[#d9d0c0] bg-white p-px text-[8px]">
                  <span className="rounded bg-[#f3efe4] px-1.5 py-px font-medium">All</span>
                  <span className="px-1.5 py-px text-[#5d6b63]">
                    Issues{" "}
                    <span className="rounded-full bg-red-100 px-1 font-semibold text-red-700">
                      1
                    </span>
                  </span>
                </span>
              </span>
              <span className="min-h-0 flex-1 overflow-hidden rounded-md bg-[#1c2420] py-1 font-mono text-[8px] leading-[1.15] text-stone-200 md:text-[9px] md:leading-[1.2]">
                {blockopsLogs.map((log) => (
                  <span
                    key={log.time + log.msg}
                    className={`block px-1.5 py-0.5 ${
                      log.level === "WARN" ? "bg-amber-400/[0.08] text-amber-100" : ""
                    }`}
                  >
                    <span className="mr-1 tabular-nums text-stone-400">{log.time}</span>
                    <span
                      className={`rounded px-0.5 text-[7px] font-semibold md:text-[8px] ${
                        log.level === "WARN"
                          ? "bg-amber-400/15 text-amber-300"
                          : "bg-emerald-400/10 text-emerald-300"
                      }`}
                    >
                      {log.level}
                    </span>
                    <span className="mt-px block truncate">{log.msg}</span>
                  </span>
                ))}
              </span>
            </span>
          </span>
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
