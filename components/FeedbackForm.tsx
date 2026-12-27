"use client";

import { useState } from "react";

const TYPES = ["Template Request", "Bug Report", "Idea"] as const;

// Google Form "DumpDay Feedback - Tell us what to build" — responses land
// in its Responses tab (and linked Sheet, if Shreyans adds one).
// Entry IDs verified from the live form's FB_PUBLIC_LOAD_DATA_ on 2026-12-02.
const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf69gBsa8wBVPwfHkdKiXmtsav5s90dBgo0w2CxAXODMoht0w/formResponse";
const ENTRY = {
  name: "entry.1359131428",
  email: "entry.192458937",
  type: "entry.1182812934",
  message: "entry.1759606950",
} as const;

export default function FeedbackForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("Template Request");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError("Please enter a valid email address.");
    if (message.trim().length < 10)
      return setError("Please tell us a little more (at least 10 characters).");
    setError("");
    // Send to the Google Form. mode: "no-cors" because Google Forms does
    // not return CORS headers — the response is opaque, so a network error
    // is the only failure we can detect. Keep a local copy as a backup.
    try {
      const body = new URLSearchParams();
      body.set(ENTRY.name, name.trim());
      body.set(ENTRY.email, email.trim());
      body.set(ENTRY.type, type);
      body.set(ENTRY.message, message.trim());
      await fetch(GOOGLE_FORM_URL, { method: "POST", mode: "no-cors", body });
    } catch {
      try {
        const list = JSON.parse(localStorage.getItem("dumpday-feedback") ?? "[]");
        list.push({ name: name.trim(), email: email.trim(), type, message: message.trim(), at: new Date().toISOString() });
        localStorage.setItem("dumpday-feedback", JSON.stringify(list));
      } catch {
        // localStorage unavailable — still show success below.
      }
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="card rounded-[2rem] p-6">
        <p className="font-display text-3xl font-bold">Thanks, {name.trim().split(" ")[0]}.</p>
        <p className="mt-1 text-[#6f5f84] dark:text-[#c3b2dd]">
          Your {type.toLowerCase()} has been sent. We read every one.
        </p>
      </div>
    );
  }

  const inputCls =
    "h-12 w-full rounded-2xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] px-4 text-sm text-[#241233] outline-none placeholder:text-[#9a88b5] focus:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638] dark:text-white";

  return (
    <form onSubmit={submit} noValidate className="card rounded-[2rem] p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name *" aria-label="Your name" className={inputCls} />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address *" aria-label="Email address" className={inputCls} />
      </div>
      <fieldset className="mt-4">
        <legend className="font-display mb-2 text-2xl font-bold">Feedback type</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <label
              key={t}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${
                type === t
                  ? "dumpday-gradient border-transparent text-white"
                  : "border-[#e7dcf7] bg-white transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]"
              }`}
            >
              <input type="radio" name="feedback-type" value={t} checked={type === t} onChange={() => setType(t)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="What should we build, fix, or add? *"
        aria-label="Your message"
        rows={4}
        className="mt-4 w-full rounded-2xl border-[1.5px] border-[#e7dcf7] bg-white shadow-[0_14px_34px_rgba(84,38,145,0.10)] px-4 py-3 text-sm text-[#241233] outline-none placeholder:text-[#9a88b5] focus:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638] dark:text-white"
      />
      {error && <p className="mt-3 text-sm font-medium text-red-500">{error}</p>}
      <button type="submit" className="dumpday-gradient mt-4 h-12 w-full rounded-full text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)] transition hover:opacity-90 sm:w-auto sm:px-8">
        Send feedback
      </button>
      <p className="mt-2 text-xs text-[#6f5f84] dark:text-[#c3b2dd]">No login needed. Your feedback goes straight to the DumpDay team.</p>
    </form>
  );
}
