import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import ProjectGrid from "@/components/ProjectGrid";
import SocialLinks from "@/components/SocialLinks";
import ScrollStory from "@/components/story/ScrollStory";

const projects = [
  {
    name: "QR Code Generator",
    href: "https://qr.nick-hess.com/",
    host: "qr.nick-hess.com",
    description:
      "A simple QR code generator I made for myself. The free ones I found all wanted an email signup.",
    preview: "qr",
    image: "/projects/qr-generator.png",
    imageAlt: "QR Code Generator with a code for nick-hess.com",
  },
  {
    name: "PiHero",
    href: "https://pihero.nick-hess.com/",
    host: "pihero.nick-hess.com",
    description:
      "A guitar hero clone made for on-the-go playing with friends. It runs on a Raspberry Pi and uses USB controllers to play. It works with guitars and drums.",
    preview: "pihero",
  },
  {
    name: "BlockOps",
    href: "https://blockops.nick-hess.com/",
    host: "blockops.nick-hess.com",
    description:
      "I've always enjoyed hosting my own Minecraft servers, so I built a web interface to manage them. It's a work in progress, but it's a fun way to manage my servers. I use it with TailScale to access my server from anywhere.",
    preview: "blockops",
  },
  {
    name: "Fantasy Football Trade Analyzer",
    href: "https://fantasy.nick-hess.com/",
    host: "fantasy.nick-hess.com",
    description:
      "As a newby to fantasy football, I want to make sure I'm not getting fleeced in my trades. I built a tool to help me analyze them.",
    preview: "fantasy",
  },
] as const;

export default function Home() {
  return (
    <div className="bg-background text-foreground">
      <ScrollStory />

      <section
        id="projects"
        className="relative flex min-h-screen flex-col px-6 pt-[calc(var(--nav-offset)+1.5rem)] pb-8"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 overflow-clip bg-neutral-900 md:hidden"
        >
          <div className="sticky top-0 h-svh overflow-hidden">
            <Image
              src="/projects_bg1.PNG"
              alt=""
              fill
              sizes="100vw"
              className="scale-125 object-cover blur-2xl brightness-75"
            />
            <div className="absolute -top-2 left-1/2 aspect-[1206/792] w-[max(calc(100%+1rem),min(150%,calc(60svh*1.52)))] -translate-x-1/2 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]">
              <Image
                src="/projects_bg1.PNG"
                alt=""
                fill
                sizes="150vw"
                className="object-cover blur-[2px]"
              />
            </div>
            <div className="absolute -right-2 -bottom-2 aspect-[1206/792] w-[max(calc(100%+1rem),min(150%,calc(60svh*1.52)))] [mask-image:linear-gradient(to_top,black_55%,transparent)]">
              <Image
                src="/projects_bg1.PNG"
                alt=""
                fill
                sizes="150vw"
                className="object-cover blur-[2px]"
              />
            </div>
          </div>
        </div>
        <div className="absolute inset-0 z-0 hidden overflow-hidden md:block">
          <div className="absolute -bottom-6 -left-6 -right-6 -top-6">
            <Image
              src="/projects_bg1.PNG"
              alt=""
              fill
              className="object-cover blur-[2px]"
            />
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-0 z-0 bg-black/35" />
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col">
          <h2 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Personal Projects
          </h2>

          <ProjectGrid projects={projects} />
        </div>
      </section>

      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative flex min-h-screen items-center justify-center bg-black px-6 py-10 pt-[calc(var(--nav-offset)+1.5rem)]"
      >
        <Image
          src="/contact_form_bg1.JPG"
          alt=""
          fill
          className="object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-black/65" />
        <div className="relative z-10 w-full max-w-xl">
          <div className="text-center">
            <h2
              id="contact-heading"
              className="text-4xl font-semibold tracking-tight text-white md:text-5xl"
            >
              Get in touch
            </h2>
            <a
              href="mailto:nicholashess0129@gmail.com"
              className="mt-4 inline-block text-lg text-white underline decoration-white/70 underline-offset-4 transition-opacity hover:opacity-80"
            >
              nicholashess0129@gmail.com
            </a>
            <SocialLinks className="mt-6" />
          </div>
          <ContactForm />
        </div>
        <footer className="absolute inset-x-0 bottom-3 z-10 text-center text-xs text-white/70">
          &copy; {new Date().getFullYear()} Nicholas Hess
        </footer>
      </section>
    </div>
  );
}
