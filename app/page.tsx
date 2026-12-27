import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import ScrollStory from "@/components/story/ScrollStory";

const projects = [
  {
    name: "QR Code Generator",
    href: "https://qr.nick-hess.com/",
    host: "qr.nick-hess.com",
    description:
      "A simple QR code generator I made for myself. The free ones I found all wanted an email signup.",
    image: "/projects/qr-generator.png",
    imageAlt: "QR Code Generator with a code for nick-hess.com",
  },
] as const;

export default function Home() {
  return (
    <div className="bg-background text-foreground">
      <ScrollStory />

      <section
        id="projects"
        className="flex min-h-screen items-center justify-center px-6 py-24 pt-[var(--nav-offset)]"
      >
        <div className="w-full max-w-4xl">
          <div className="text-center">
            <h2 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
              Projects
            </h2>
          </div>

          <ul className="mt-14 grid gap-6">
            {projects.map((project) => (
              <li key={project.href}>
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid overflow-hidden rounded-3xl border border-foreground/10 bg-background transition-[border-color,box-shadow] duration-300 hover:border-foreground/20 hover:shadow-[0_18px_50px_rgba(0,0,0,0.06)] md:grid-cols-[1.15fr_1fr]"
                >
                  <span className="relative block aspect-[16/10] overflow-hidden bg-[#e5e7eb]">
                    <Image
                      src={project.image}
                      alt={project.imageAlt}
                      fill
                      sizes="(min-width: 768px) 28rem, 100vw"
                      className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="flex flex-col justify-center px-7 py-8 md:px-10 md:py-10">
                    <span className="block text-3xl font-semibold tracking-tight text-foreground">
                      {project.name}
                    </span>
                    <span className="mt-3 block text-base leading-relaxed text-secondary">
                      {project.description}
                    </span>
                    <span className="mt-7 inline-flex items-center gap-2 text-base font-medium text-primary">
                      Visit {project.host}
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-300 motion-safe:group-hover:translate-x-0.5"
                      >
                        &rarr;
                      </span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="contact"
        className="flex min-h-screen items-center justify-center px-6 pt-[var(--nav-offset)]"
      >
        <div className="w-full max-w-xl">
          <div className="text-center">
            <h2 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
              Get in touch
            </h2>
            <a
              href="mailto:nicholashess0129@gmail.com"
              className="mt-4 inline-block text-lg text-secondary transition-colors hover:text-primary"
            >
              nicholashess0129@gmail.com
            </a>
          </div>
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
