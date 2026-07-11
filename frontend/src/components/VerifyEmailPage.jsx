import React, { useEffect, useState } from "react";
import { verifyEmailRequest } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function VerifyEmailPage({ token, onDone }) {
  const { user, updateUser } = useAuth();
  const [status, setStatus] = useState("verifying"); // "verifying" | "success" | "error"
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    verifyEmailRequest(token)
      .then((data) => {
        if (cancelled) return;
        setStatus("success");
        setMessage(data.message);
        // If this is the currently logged-in user, reflect the verified
        // status immediately without requiring a re-login.
        if (user) updateUser({ ...user, is_verified: true });
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus("error");
        setMessage(err.response?.data?.detail || "This link is invalid or has expired.");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line
  }, [token]);

  return (
    <div className="pb-16 flex justify-center">
      <div className="w-full max-w-md">
        <div className="dashed-box glass-badge inline-block px-4 py-2 rounded-md mb-4">
          <p className="text-white text-xs sm:text-sm tracking-[0.3em] uppercase">
            Email verification......
          </p>
        </div>

        <section className="glass-panel rounded-[28px] px-6 sm:px-10 py-8 sm:py-10 text-center">
          <h1 className="font-display text-white text-3xl sm:text-4xl leading-[0.95] mb-4 [text-shadow:0_0_30px_rgba(60,155,255,0.35)]">
            {status === "verifying" ? "VERIFYING..." : status === "success" ? "VERIFIED" : "OOPS"}
          </h1>
          <p className="text-white/70 text-sm mb-8">
            {status === "verifying" ? "One moment..." : message}
          </p>
          {status !== "verifying" && (
            <button
              type="button"
              onClick={onDone}
              className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full"
            >
              Continue to KHADAMNI
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
