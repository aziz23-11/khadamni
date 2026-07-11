import React, { useState } from "react";
import { resetPasswordRequest } from "../api/auth";

export default function ResetPasswordPage({ token, onDone }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await resetPasswordRequest(token, password);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.detail || "This link is invalid or has expired.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pb-16 flex justify-center">
      <div className="w-full max-w-md">
        <div className="dashed-box glass-badge inline-block px-4 py-2 rounded-md mb-4">
          <p className="text-white text-xs sm:text-sm tracking-[0.3em] uppercase">
            New password......
          </p>
        </div>

        <section className="glass-panel rounded-[28px] px-6 sm:px-10 py-8 sm:py-10">
          <h1 className="font-display text-white text-3xl sm:text-4xl leading-[0.95] mb-2 [text-shadow:0_0_30px_rgba(60,155,255,0.35)]">
            RESET PASSWORD
          </h1>

          {success ? (
            <>
              <p className="text-white/70 text-sm mb-8 mt-4">
                Your password has been reset. You can now log in with your new password.
              </p>
              <button
                type="button"
                onClick={onDone}
                className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full"
              >
                Go to log in
              </button>
            </>
          ) : (
            <>
              <p className="text-white/60 text-sm mb-8">Choose a new password for your account.</p>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-white/50 mb-1.5">
                    New password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-white/50 mb-1.5">
                    Confirm new password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md"
                  />
                </div>

                {error && <p className="text-sm text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full disabled:opacity-50 mt-2"
                >
                  {loading ? "Please wait..." : "Reset password"}
                </button>
              </form>
            </>
          )}
        </section>

        <button
          type="button"
          onClick={onDone}
          className="w-full text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white py-4 text-center"
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
