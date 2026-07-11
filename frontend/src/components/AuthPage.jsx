import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { forgotPasswordRequest } from "../api/auth";

const initialFields = { name: "", email: "", password: "", confirmPassword: "" };

export default function AuthPage({ onSuccess, onCancel }) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "signup" | "forgot"
  const [fields, setFields] = useState(initialFields);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  function updateField(key, value) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError(null);
    setForgotSubmitted(false);
    setFields(initialFields);
  }

  function validate() {
    if (!fields.email.trim()) return "Please enter your email.";
    if (!/^\S+@\S+\.\S+$/.test(fields.email.trim())) return "Please enter a valid email address.";
    if (mode === "forgot") return null;
    if (!fields.password) return "Please enter your password.";
    if (mode === "signup") {
      if (!fields.name.trim()) return "Please enter your name.";
      if (fields.password.length < 6) return "Password must be at least 6 characters.";
      if (fields.password !== fields.confirmPassword) return "Passwords do not match.";
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      if (mode === "forgot") {
        await forgotPasswordRequest(fields.email.trim());
        setForgotSubmitted(true);
      } else if (mode === "login") {
        await login(fields.email.trim(), fields.password);
        onSuccess?.();
      } else {
        await signup(fields.name.trim(), fields.email.trim(), fields.password);
        onSuccess?.();
      }
    } catch (err) {
      const backendMessage = err.response?.data?.detail || err.response?.data?.message;
      setError(
        backendMessage ||
          (mode === "login"
            ? "Invalid email or password."
            : mode === "forgot"
            ? "Something went wrong. Please try again."
            : "Couldn't create your account. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pb-16 flex justify-center">
      <div className="w-full max-w-md">
        <div className="dashed-box glass-badge inline-block px-4 py-2 rounded-md mb-4">
          <p className="text-white text-xs sm:text-sm tracking-[0.3em] uppercase">
            {mode === "login" ? "Welcome back......" : "Join us......"}
          </p>
        </div>

        <section className="glass-panel rounded-[28px] px-6 sm:px-10 py-8 sm:py-10">
          <h1 className="font-display text-white text-3xl sm:text-4xl leading-[0.95] mb-2 [text-shadow:0_0_30px_rgba(60,155,255,0.35)]">
            {mode === "login" ? "LOG IN" : mode === "signup" ? "SIGN UP" : "RESET PASSWORD"}
          </h1>
          <p className="text-white/60 text-sm mb-8">
            {mode === "login"
              ? "Log in to check your next job match."
              : mode === "signup"
              ? "Create an account to start matching your CV."
              : "Enter your email and we'll send you a reset link."}
          </p>

          {/* Mode toggle */}
          {mode !== "forgot" && (
            <div className="flex gap-1 text-[11px] font-bold uppercase mb-8">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`flex-1 px-3 py-2.5 rounded-md border transition-colors ${
                  mode === "login"
                    ? "btn-glow border-transparent text-white"
                    : "border-white/25 text-white/60 hover:border-white/50"
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`flex-1 px-3 py-2.5 rounded-md border transition-colors ${
                  mode === "signup"
                    ? "btn-glow border-transparent text-white"
                    : "border-white/25 text-white/60 hover:border-white/50"
                }`}
              >
                Sign up
              </button>
            </div>
          )}

          {mode === "forgot" && forgotSubmitted ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-white/70 leading-relaxed">
                If an account exists for <span className="text-white font-semibold">{fields.email}</span>,
                a password reset link has been sent. Check your inbox (and spam folder).
              </p>
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full"
              >
                Back to log in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === "signup" && (
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-white/50 mb-1.5">
                    Name
                  </label>
                  <input
                    type="text"
                    value={fields.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    className="w-full text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/50 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={fields.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md"
                />
              </div>

              {mode !== "forgot" && (
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-white/50 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    value={fields.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    className="w-full text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md"
                  />
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-[11px] text-white/50 hover:text-white mt-1.5 underline underline-offset-2"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
              )}

              {mode === "signup" && (
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-white/50 mb-1.5">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    value={fields.confirmPassword}
                    onChange={(e) => updateField("confirmPassword", e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md"
                  />
                </div>
              )}

              {error && <p className="text-sm text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full disabled:opacity-50 mt-2"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                  ? "Log in"
                  : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
              </button>

              {mode === "forgot" && (
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="text-[11px] text-white/50 hover:text-white text-center underline underline-offset-2"
                >
                  Back to log in
                </button>
              )}
            </form>
          )}

          {mode !== "forgot" && (
            <p className="text-white/50 text-xs text-center mt-6">
              {mode === "login" ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                className="text-[#8fd0ff] font-semibold underline underline-offset-2 hover:text-[#cfe6ff]"
              >
                {mode === "login" ? "Sign up" : "Log in"}
              </button>
            </p>
          )}
        </section>

        <button
          type="button"
          onClick={onCancel}
          className="w-full text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white py-4 text-center"
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
