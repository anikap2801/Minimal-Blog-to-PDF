import React from "react";
import SplitText from "./components/SplitText";
import { useState } from "react";
import api from "./api";
import "./Login.css";

export default function Signup({ onSignupComplete }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      await api.post("/admin/register", { username, password });
      setMsg("Account created successfully!");
      onSignupComplete();
    } catch {
      setMsg("Signup failed – try a different username");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-wrapper" role="main">
      <SplitText text="HeyThere!" className="login-title" />

      <section className="login-box">
        <form onSubmit={handleSignup}>
          <label className="sr-only" htmlFor="new-username">Username</label>
          <input
            id="new-username"
            aria-label="New username"
            type="text"
            placeholder="Choose username"
            value={username}
            disabled={loading}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label className="sr-only" htmlFor="new-password">Password</label>
          <input
            id="new-password"
            aria-label="New password"
            type="password"
            placeholder="Choose password"
            value={password}
            disabled={loading}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" aria-busy={loading}>
            {loading ? "Creating..." : "Sign Up"}
          </button>
        </form>

        <p
          className="switch-text"
          onClick={onSignupComplete}
          role="button"
          tabIndex="0"
        >
          Already have an account? Login
        </p>

        {msg && (
          <div aria-live="polite" className="status-msg">
            {msg}
          </div>
        )}
      </section>
    </main>
  );
}