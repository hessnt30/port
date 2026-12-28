"use client";

import { motion, useReducedMotion } from "motion/react";
import ProjectPreview, { type ProjectPreviewKind } from "./ProjectPreview";

export type Project = {
  name: string;
  href: string;
  host: string;
  description: string;
  preview: ProjectPreviewKind;
  image?: string;
  imageAlt?: string;
};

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
          key={project.href}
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
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full min-h-[15rem] flex-col overflow-hidden rounded-[1.35rem] border border-white/20 bg-black/45 shadow-[0_18px_40px_rgba(0,0,0,0.22)] backdrop-blur-md transition-[border-color,transform,box-shadow] duration-300 hover:border-white/45 hover:shadow-[0_24px_50px_rgba(0,0,0,0.32)] motion-safe:hover:-translate-y-1.5 md:min-h-0"
          >
            <span className="relative block h-36 shrink-0 overflow-hidden md:h-auto md:min-h-0 md:flex-1">
              <ProjectPreview
                kind={project.preview}
                image={project.image}
                imageAlt={project.imageAlt}
              />
            </span>
            <span className="flex shrink-0 flex-col px-5 py-4 md:px-6 md:py-5">
              <span className="block text-xl font-semibold tracking-tight text-white md:text-2xl">
                {project.name}
              </span>
              <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/75 md:text-base">
                {project.description}
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white md:text-base">
                {project.host}
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </span>
            </span>
          </a>
        </motion.li>
      ))}
    </ul>
  );
}
