export default function Home() {
  const comingSoon = Array(300).fill("COMING SOON");

  return (
    <div className="bg-background text-foreground">
      <section
        id="home"
        className="relative flex min-h-screen w-full items-center justify-center overflow-hidden pt-[var(--nav-offset)]"
      >
        <main className="relative z-10">
          <div className="bg-background px-12 py-8 font-bold">
            <h1 className="text-center text-4xl text-foreground md:text-6xl">
              COMING SOON
            </h1>
            <p className="text-center text-foreground md:text-2xl">
              nicholashess0129@gmail.com
            </p>
          </div>
        </main>
      </section>

      <section
        id="work"
        className="flex min-h-screen items-center justify-center px-6 pt-[var(--nav-offset)]"
      >
        <div className="max-w-xl text-center">
          <p className="mb-3 text-[13px] tracking-[0.18em] text-secondary uppercase">
            Work
          </p>
          <h2 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            Selected projects
          </h2>
          <p className="mt-4 text-lg text-secondary">Coming soon.</p>
        </div>
      </section>

      <section
        id="about"
        className="flex min-h-screen items-center justify-center px-6 pt-[var(--nav-offset)]"
      >
        <div className="max-w-xl text-center">
          <p className="mb-3 text-[13px] tracking-[0.18em] text-secondary uppercase">
            About
          </p>
          <h2 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            Nick Hess
          </h2>
          <p className="mt-4 text-lg text-secondary">More to come.</p>
        </div>
      </section>

      <section
        id="contact"
        className="flex min-h-screen items-center justify-center px-6 pt-[var(--nav-offset)]"
      >
        <div className="max-w-xl text-center">
          <p className="mb-3 text-[13px] tracking-[0.18em] text-secondary uppercase">
            Contact
          </p>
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
      </section>
    </div>
  );
}
