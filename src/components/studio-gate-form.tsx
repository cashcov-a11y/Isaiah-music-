"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StudioGateForm() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  return (
    <main className="shell section">
      <div className="kicker">Studio</div>
      <h1 className="display page-title">Enter the passcode</h1>
      <p className="lede">The studio stays locked until the passcode is entered.</p>
      <form
        className="card stack"
        style={{ maxWidth: 420, marginTop: 24 }}
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          const response = await fetch("/api/studio/unlock", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ passcode }),
          });
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          if (!response.ok) {
            setError(data.error || "That passcode did not match.");
            return;
          }
          setPasscode("");
          router.refresh();
        }}
      >
        <label className="field">
          <span>Passcode</span>
          <input
            value={passcode}
            onChange={(event) => setPasscode(event.target.value)}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            required
          />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn" type="submit">
          Open studio
        </button>
      </form>
    </main>
  );
}
