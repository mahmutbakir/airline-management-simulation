"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    const s = createClient();

    const { error } = await s.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name.trim(),
        },
      },
    });

    setMsg(
      error
        ? error.message
        : "Account created. Check your email if confirmation is enabled."
    );
  }

  return (
    <main className="shell">
      <form className="card stack" onSubmit={submit}>
        <h1>Create student account</h1>

        <p className="muted">
          All accounts other than the designated instructor email are student
          accounts.
        </p>

        <label>Name &amp; Surname</label>
        <input
          className="input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
        />

        <label>Email</label>
        <input
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <label>Password</label>
        <input
          className="input"
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
        />

        <button className="btn">Create account</button>

        {msg && <p>{msg}</p>}
      </form>
    </main>
  );
}
