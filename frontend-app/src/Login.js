import React from "react";
import SplitText from "./components/SplitText";
import { useState } from "react";
import api from "./api";
import "./Login.css";

export default function Login({ onLoginSuccess, switchToSignup }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const res = await api.post("/admin/login", { username, password });
      localStorage.setItem("token", res.data.token);
      setMsg("Login successful!");
      onLoginSuccess();
    } catch {
      setMsg("Login failed – check credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-wrapper" role="main">
      <SplitText text="Welcome Back!" className="login-title" />

      <section className="login-box">
        <form onSubmit={handleLogin}>
          <label className="sr-only" htmlFor="username">Username</label>
          <input
            id="username"
            aria-label="Username"
            type="text"
            placeholder="Email or Username"
            value={username}
            disabled={loading}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label className="sr-only" htmlFor="password">Password</label>
          <input
            id="password"
            aria-label="Password"
            type="password"
            placeholder="Password"
            value={password}
            disabled={loading}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" aria-busy={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p
          className="switch-text"
          onClick={switchToSignup}
          role="button"
          tabIndex="0"
        >
          Need an account? Sign Up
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
