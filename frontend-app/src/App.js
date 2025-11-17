// src/App.js

import React, { useState, useEffect } from "react";
import Login from "./Login";
import Signup from "./Signup";
import Aurora from "./components/Aurora";
import PDFConverter from "./components/PDFConverter";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSignup, setIsSignup] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
  };

  if (isAuthenticated) {
    return (
      <div style={{ position: "relative", height: "100vh", width: "100vw" }}>
        <Aurora />

        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 2,
            background: "rgba(0, 0, 0, 0.5)",
            padding: "30px",
            borderRadius: "12px",
            backdropFilter: "blur(10px)",
            width: "60%",
            maxWidth: "580px",
            textAlign: "center",
            color: "#fff",
          }}
        >
          <PDFConverter />
        </div>

        <button
          onClick={handleLogout}
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            background: "#ff4f4f",
            padding: "10px 18px",
            borderRadius: "6px",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            zIndex: 3,
            fontWeight: "bold",
          }}
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <>
      {isSignup ? (
        <Signup onSignupComplete={() => setIsSignup(false)} />
      ) : (
        <Login
          switchToSignup={() => setIsSignup(true)}
          onLoginSuccess={() => setIsAuthenticated(true)}
        />
      )}
    </>
  );
}
