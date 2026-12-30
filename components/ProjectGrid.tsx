"use client";

import { motion, useReducedMotion } from "motion/react";
import ProjectPreview, { type ProjectPreviewKind } from "./ProjectPreview";

export type Project = {
  name: string;
  href?: string;
  host?: string;
  description: string;
  preview: ProjectPreviewKind;
  image?: string;
  imageAlt?: string;
  comingSoon?: boolean;
};

const cardClassName =
  "group flex h-full min-h-[15rem] flex-col overflow-hidden rounded-[1.35rem] border border-white/20 bg-black/45 shadow-[0_18px_40px_rgba(0,0,0,0.22)] backdrop-blur-md md:min-h-0";

function ProjectCardBody({ project }: { project: Project }) {
  return (
    <>
      <span className="relative block h-36 shrink-0 overflow-hidden md:h-auto md:min-h-0 md:flex-1">
        <ProjectPreview
          kind={project.preview}
          image={project.image}
          imageAlt={project.imageAlt}
        />
        {project.comingSoon ? (
          <span className="absolute inset-0 bg-black/35">
            <span className="project-construction absolute inset-x-[-18%] top-[18%] flex rotate-[-8deg] items-center justify-center py-1.5 shadow-[0_8px_18px_rgba(0,0,0,0.28)]">
              <span className="rounded-sm bg-black px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 md:text-xs">
                Under construction
              </span>
            </span>
            <span className="project-construction absolute inset-x-[-18%] bottom-[16%] flex rotate-[7deg] items-center justify-center py-1.5 shadow-[0_8px_18px_rgba(0,0,0,0.28)]">
              <span className="rounded-sm bg-black px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 md:text-xs">
                Not uploaded yet
              </span>
            </span>
          </span>
        ) : null}
      </span>
      <span className="flex shrink-0 flex-col px-5 py-4 md:px-6 md:py-5">
        <span className="flex flex-wrap items-center gap-2">
          <span className="block text-xl font-semibold tracking-tight text-white md:text-2xl">
            {project.name}
          </span>
          {project.comingSoon ? (
            <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-black md:text-[11px]">
              Under construction
            </span>
          ) : null}
        </span>
        <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/75 md:text-base">
          {project.description}
        </span>
        {project.comingSoon ? (
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-amber-200 md:text-base">
            Not uploaded yet
          </span>
        ) : (
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white md:text-base">
            {project.host}
            <span
              aria-hidden="true"
              className="transition-transform duration-300 motion-safe:group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </span>
        )}
      </span>
    </>
  );
}

export default function ProjectGrid({
  projects,
}: {
  projects: readonly Project[];
}) {
  const reduceMotion = useReducedMotion();

  return (
    <ul className="mt-6 grid flex-1 gap-4 md:grid-cols-2 md:grid-rows-2">
      {projects.map((project, index) => (
        <motion.li
          key={project.name}
          className="min-h-0"
          initial={reduceMotion ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{
            duration: 0.55,
            delay: reduceMotion ? 0 : index * 0.12,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {project.comingSoon || !project.href ? (
            <div
              className={`${cardClassName} cursor-default`}
              aria-label={`${project.name}, under construction and not uploaded yet`}
            >
              <ProjectCardBody project={project} />
            </div>
          ) : (
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${cardClassName} transition-[border-color,transform,box-shadow] duration-300 hover:border-white/45 hover:shadow-[0_24px_50px_rgba(0,0,0,0.32)] motion-safe:hover:-translate-y-1.5`}
            >
              <ProjectCardBody project={project} />
            </a>
          )}
        </motion.li>
      ))}
    </ul>
  );
}
