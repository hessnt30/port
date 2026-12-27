"use client";

import { FormEvent, useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

const fieldClass =
  "mt-2 w-full rounded-2xl border border-foreground/10 bg-background px-4 py-3 text-base text-foreground outline-none transition-colors placeholder:text-secondary/70 focus:border-primary/50 focus:ring-2 focus:ring-primary/20";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          company: data.get("company"),
        }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setStatus("error");
        setError(result.error || "The message could not be sent. Please try again.");
        return;
      }

      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
      setError("The message could not be sent. Please try again.");
    }
  }

  if (status === "sent") {
    return (
      <p className="mt-8 text-lg text-secondary" role="status">
        Thanks. Your message is on its way.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative mt-10 text-left">
      <label className="block text-sm font-medium text-foreground">
        Name
        <input
          className={fieldClass}
          type="text"
          name="name"
          autoComplete="name"
          required
          maxLength={100}
        />
      </label>

      <label className="mt-5 block text-sm font-medium text-foreground">
        Email
        <input
          className={fieldClass}
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>

      <label className="mt-5 block text-sm font-medium text-foreground">
        Message
        <textarea
          className={`${fieldClass} min-h-36 resize-y`}
          name="message"
          required
          maxLength={5000}
        />
      </label>

      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status === "error" && (
        <p className="mt-4 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-7 inline-flex items-center gap-2 text-base font-medium text-primary transition-opacity hover:opacity-70 disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Send message"}
        <span aria-hidden="true">&rarr;</span>
      </button>
    </form>
  );
}
