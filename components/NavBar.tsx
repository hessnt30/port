"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const links = [
  { href: "#about", id: "about", label: "About" },
  { href: "#projects", id: "projects", label: "Projects" },
  { href: "#contact", id: "contact", label: "Contact" },
] as const;

const sectionIds = links.map((link) => link.id);

function isSectionId(id: string): id is (typeof sectionIds)[number] {
  return (sectionIds as readonly string[]).includes(id);
}

function sectionAtScroll() {
  const midpoint = window.innerHeight * 0.45;
  let current: (typeof sectionIds)[number] = sectionIds[0];

  for (const id of sectionIds) {
    const section = document.getElementById(id);
    if (!section) continue;
    const rect = section.getBoundingClientRect();
    if (rect.top <= midpoint) current = id;
  }

  return current;
}

function navOffset(header: HTMLElement | null) {
  return header?.getBoundingClientRect().height ?? 0;
}

function scrollToSection(
  section: HTMLElement,
  header: HTMLElement | null,
  instant = false,
) {
  const offset = navOffset(header);
  const sectionTop = window.scrollY + section.getBoundingClientRect().top;
  const available = window.innerHeight - offset;
  const top =
    section.offsetHeight >= available
      ? sectionTop
      : sectionTop - offset - (available - section.offsetHeight) / 2;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  window.scrollTo({
    top: Math.max(0, top),
    behavior: instant || reduceMotion ? "auto" : "smooth",
  });
}

export default function NavBar() {
  const [active, setActive] = useState("about");
  const headerRef = useRef<HTMLElement>(null);

  const syncNavOffset = useCallback(() => {
    document.documentElement.style.setProperty(
      "--nav-offset",
      `${navOffset(headerRef.current)}px`,
    );
  }, []);

  const goTo = useCallback((id: string, instant = false) => {
    const section = document.getElementById(id);
    if (!section) return;
    scrollToSection(section, headerRef.current, instant);
    setActive(id);
  }, []);

  const onNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    event.preventDefault();
    const hash = `#${id}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
    goTo(id);
  };

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    syncNavOffset();
    const observer = new ResizeObserver(syncNavOffset);
    observer.observe(header);
    window.addEventListener("resize", syncNavOffset);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncNavOffset);
    };
  }, [syncNavOffset]);

  useEffect(() => {
    let frame = 0;

    const syncActive = () => {
      frame = 0;
      setActive(sectionAtScroll());
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(syncActive);
    };

    frame = window.requestAnimationFrame(syncActive);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScroll);
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.replace("#", "") || "about";
      if (!isSectionId(id)) return;
      goTo(id);
    };

    const initialId = window.location.hash.replace("#", "");
    if (initialId && isSectionId(initialId)) {
      goTo(initialId, true);
    }

    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);

    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, [goTo]);

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4"
    >
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex h-11 items-center rounded-full border border-foreground/10 bg-background/60 px-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md"
      >
        <Link
          href="#about"
          aria-label="About"
          onClick={(event) => onNavClick(event, "about")}
          className="flex size-8 items-center justify-center rounded-full transition-colors duration-200 hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Image
            src="/apple-touch-icon.png"
            alt=""
            width={20}
            height={20}
            className="size-5 rounded-full"
            priority
          />
        </Link>

        {links.map((link) => {
          const isActive = active === link.id;

          return (
            <Link
              key={link.id}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              onClick={(event) => onNavClick(event, link.id)}
              className={`rounded-full px-3 py-1.5 text-base font-bold text-sm uppercase tracking-wider leading-none tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                isActive
                  ? "bg-foreground/10 text-foreground"
                  : "text-secondary hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
