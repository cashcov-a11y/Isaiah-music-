"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StudioGateForm() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [authorPasscode, setAuthorPasscode] = useState("");
  const [error, setError] = useState("");
  const [authorError, setAuthorError] = useState("");

  async function unlock(path: string, value: string, fallback: string, setMessage: (message: string) => void) {
    setMessage("");
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ passcode: value }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setMessage(data.error || fallback);
      return false;
    }
    router.refresh();
    return true;
  }

  return (
    <main className="shell section">
      <div className="kicker">Studio</div>
      <h1 className="display page-title">Enter a passcode</h1>
      <p className="lede">The studio stays locked until a passcode is entered. Neither login asks for an email.</p>
      <div className="grid-2" style={{ marginTop: 24 }}>
        <form
          className="card stack"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await unlock("/api/studio/unlock", passcode, "That passcode did not match.", setError)) setPasscode("");
          }}
        >
          <div className="kicker">Studio passcode</div>
          <label className="field">
            <span>Passcode</span>
            <input
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              type="password"
              autoComplete="off"
              required
            />
          </label>
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="submit">
            Open studio
          </button>
        </form>
        <form
          className="card stack"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await unlock("/api/studio/author-unlock", authorPasscode, "That author passcode did not match.", setAuthorError)) {
              setAuthorPasscode("");
            }
          }}
        >
          <div className="kicker">Author login</div>
          <label className="field">
            <span>Author passcode</span>
            <input
              value={authorPasscode}
              onChange={(event) => setAuthorPasscode(event.target.value)}
              type="password"
              autoComplete="off"
              required
            />
          </label>
          {authorError ? <p className="error">{authorError}</p> : null}
          <button className="btn" type="submit">
            Open as author
          </button>
        </form>
      </div>
    </main>
  );
}
