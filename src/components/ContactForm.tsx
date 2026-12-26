"use client";

import { useId, useRef, useState } from "react";
import { asText, looksLikeEmail, mailLink, MESSAGE_MAX, type Message } from "@/lib/message";

type Field = keyof Message;

function check({ from, email, message }: Message): { field: Field; text: string } | null {
  if (!from) return { field: "from", text: "Add your name so I know who the message is from." };
  if (email && !looksLikeEmail(email))
    return { field: "email", text: "That email address doesn\u2019t look right. Fix it, or leave it empty." };
  if (!message) return { field: "message", text: "Write a message to send." };
  return null;
}

/** Opens the visitor's own email app with the message filled in. The site itself sends nothing. */
export function ContactForm({ to }: { to: string }) {
  const [error, setError] = useState<{ field: Field; text: string } | null>(null);
  const [sent, setSent] = useState<Message | null>(null);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const errorId = useId();
  const fallback = useRef<HTMLTextAreaElement>(null);

  const link = sent && mailLink(to, sent);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const read = (field: Field) => String(data.get(field) ?? "").trim();
    const message: Message = { from: read("from"), email: read("email"), message: read("message") };
    const problem = check(message);
    setError(problem);
    setCopied("idle");
    if (problem) {
      setSent(null);
      e.currentTarget.querySelector<HTMLElement>(`[name="${problem.field}"]`)?.focus();
      return;
    }
    setSent(message);
    const { href, complete } = mailLink(to, message);
    if (complete) window.location.assign(href);
  };

  const copy = async () => {
    if (!sent) return;
    try {
      await navigator.clipboard.writeText(asText(to, sent));
      setCopied("done");
    } catch {
      // Clipboard blocked: show the text selected, ready for Ctrl/Cmd+C.
      setCopied("failed");
      requestAnimationFrame(() => fallback.current?.select());
    }
  };

  const invalid = (field: Field) =>
    error?.field === field ? { "aria-invalid": true, "aria-describedby": errorId } : {};

  return (
    // Once the text changes, the link made from the old text is out of date.
    <form className="contact-form" onSubmit={onSubmit} onChange={() => setSent(null)} noValidate aria-labelledby="form-title">
      <h2 id="form-title">Send me a message</h2>
      <div className="field-row">
        <label className="field">
          <span>Your name</span>
          <input name="from" autoComplete="name" required maxLength={80} {...invalid("from")} />
        </label>
        <label className="field">
          <span>
            Your email <span className="dim">(optional)</span>
          </span>
          <input name="email" type="email" autoComplete="email" maxLength={120} {...invalid("email")} />
        </label>
      </div>
      <label className="field">
        <span>Message</span>
        <textarea name="message" rows={7} required maxLength={MESSAGE_MAX} {...invalid("message")} />
      </label>
      {error && (
        <p className="field-error" role="alert" id={errorId}>
          {error.text}
        </p>
      )}
      <div className="contact-send">
        <button type="submit" className="btn btn-primary">
          Send message
        </button>
        <p role="status">
          {!link
            ? "Opens your email app with the message ready to go."
            : link.complete
              ? "Your email app should be open now. Press send there."
              : "Your message is too long to open in an email by itself. Copy it, then paste it into the email."}
        </p>
      </div>
      {link && (
        <p className="contact-after">
          <button type="button" className="show-go" onClick={copy}>
            <span aria-live="polite">{copied === "done" ? "Copied" : "Copy the message"}</span>
          </button>
          <a className="show-go" href={link.href}>
            {link.complete ? "Open the email again" : "Open an email to paste into"}
          </a>
        </p>
      )}
      {link && copied === "failed" && (
        <label className="field">
          <span>Your browser blocked copying. Select this text and copy it:</span>
          <textarea ref={fallback} readOnly rows={6} value={asText(to, sent)} />
        </label>
      )}
    </form>
  );
}
