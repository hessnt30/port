"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const links = [
  { href: "#work", id: "work", label: "Work" },
  { href: "#about", id: "about", label: "About" },
  { href: "#contact", id: "contact", label: "Contact" },
] as const;

const sectionIds = ["home", ...links.map((link) => link.id)];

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
  const [active, setActive] = useState("home");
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
    const nodes = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));

    if (nodes.length === 0) return;

    const offset = navOffset(headerRef.current);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target.id) {
          setActive(visible.target.id);
        }
      },
      {
        rootMargin: `-${Math.round(offset)}px 0px -45% 0px`,
        threshold: [0.1, 0.35, 0.6],
      },
    );

    nodes.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.replace("#", "") || "home";
      if (!sectionIds.includes(id)) return;
      goTo(id);
    };

    const initialId = window.location.hash.replace("#", "");
    if (initialId && sectionIds.includes(initialId)) {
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
        className="pointer-events-auto flex h-11 items-center rounded-full border border-foreground/10 bg-background/70 px-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-2xl"
      >
        <Link
          href="#home"
          aria-label="Home"
          aria-current={active === "home" ? "page" : undefined}
          onClick={(event) => onNavClick(event, "home")}
          className={`flex size-8 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
            active === "home" ? "bg-foreground/10" : "hover:bg-foreground/5"
          }`}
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
