import Image from "next/image";
import { smallFrame, type Scene } from "./scenes";
import { AlbumMarksStatic } from "./AlbumMarks";
import { TeamMarksStatic } from "./TeamMarks";
import { TechMarksStatic } from "./TechMarks";

function posterOf(scene: Scene) {
  if (scene.poster) return scene.poster;
  return scene.kind === "frames" ? smallFrame(scene.idle.frames[0]) : undefined;
}

/** Static layout for visitors who prefer reduced motion: no pinning or scrubbing. */
export default function StoryFallback({ scenes }: { scenes: Scene[] }) {
  return (
    <section id="about" className="relative pt-[var(--nav-offset)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-primary md:w-2"
      />
      {scenes.map((scene, index) => {
        const poster = posterOf(scene);
        const { copy } = scene;
        return (
          <article
            key={scene.id}
            className="grid min-h-[80svh] items-center gap-10 px-8 py-16 sm:px-12 md:grid-cols-2 md:px-16"
          >
            <div className="max-w-xl">
              {copy.eyebrow && (
                <p className="mb-3 text-[13px] tracking-[0.18em] text-secondary uppercase">
                  {copy.eyebrow}
                </p>
              )}
              {index === 0 ? (
                <h1 className="text-5xl font-semibold tracking-tight text-foreground sm:text-6xl md:text-7xl">
                  {copy.title}
                </h1>
              ) : (
                <h2 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  {copy.title}
                </h2>
              )}
              <p className="mt-5 max-w-md text-lg leading-relaxed text-secondary">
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
              {scene.id === "football" && <TeamMarksStatic />}
              {scene.id === "music" && <AlbumMarksStatic />}
              {scene.id === "code" && <TechMarksStatic />}
            </div>
            {poster && (
              <Image
                src={poster}
                alt=""
                width={576}
                height={1024}
                unoptimized
                className="h-auto w-full"
              />
            )}
          </article>
        );
      })}
    </section>
  );
}
