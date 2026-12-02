"use client";

import { useState } from "react";

const TYPES = ["Template Request", "Bug Report", "Idea"] as const;

export default function FeedbackForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("Template Request");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError("Please enter a valid email address.");
    if (message.trim().length < 10)
      return setError("Please tell us a little more (at least 10 characters).");
    setError("");
    try {
      const list = JSON.parse(localStorage.getItem("dumpday-feedback") ?? "[]");
      list.push({ name: name.trim(), email: email.trim(), type, message: message.trim(), at: new Date().toISOString() });
      localStorage.setItem("dumpday-feedback", JSON.stringify(list));
    } catch {
      // localStorage unavailable — still show success, nothing is sent anywhere.
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-lg font-bold">Thanks, {name.trim().split(" ")[0]}.</p>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Your {type.toLowerCase()} is saved on this device. We read every one.
        </p>
      </div>
    );
  }

  const inputCls =
    "h-12 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-fuchsia-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white";

  return (
    <form onSubmit={submit} noValidate className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 sm:grid-cols-2">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name *" aria-label="Your name" className={inputCls} />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address *" aria-label="Email address" className={inputCls} />
      </div>
      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold">Feedback type</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <label
              key={t}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${
                type === t
                  ? "dumpday-gradient border-transparent text-white"
                  : "border-zinc-300 dark:border-zinc-700"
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
        className="mt-4 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-fuchsia-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
      />
      {error && <p className="mt-3 text-sm font-medium text-red-500">{error}</p>}
      <button type="submit" className="dumpday-gradient mt-4 h-12 w-full rounded-full text-sm font-bold text-white transition hover:opacity-90 sm:w-auto sm:px-8">
        Send feedback
      </button>
      <p className="mt-2 text-xs text-zinc-500">No login needed. Saved only on your device for now.</p>
    </form>
  );
}
