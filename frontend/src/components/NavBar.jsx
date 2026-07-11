import React from "react";
import { resolveAssetUrl } from "../api/users";

export default function NavBar({
  view,
  onNavigateHome,
  onNavigateAuth,
  onNavigateProfile,
  onNavigateTryNow,
  onNavigateAbout,
  user,
  onLogout,
}) {
  const avatarUrl = resolveAssetUrl(user?.avatar_url);

  return (
    <header className="glass-panel flex items-center justify-between py-3 px-5 sm:px-6 mb-6 rounded-full">
      <button
        type="button"
        onClick={onNavigateHome}
        className="font-display text-xl sm:text-2xl tracking-tight bg-gradient-to-r from-[#cfe6ff] via-[#5aa4f5] to-[#cfe6ff] bg-clip-text text-transparent"
      >
        KHADAMNI<span className="text-[#5aa4f5]">.</span>
      </button>

      <nav className="hidden sm:flex items-center gap-1 text-sm font-semibold text-white/80">
        <button
          type="button"
          onClick={onNavigateHome}
          className={`px-4 py-2 rounded-full transition-colors ${
            view === "home"
              ? "bg-gradient-to-r from-[#1c6fe0] to-[#43aef0] text-white shadow-[0_0_16px_rgba(30,150,240,0.4)]"
              : "hover:text-white hover:bg-white/5"
          }`}
        >
          Home
        </button>
        <button
          type="button"
          onClick={onNavigateTryNow}
          className="px-4 py-2 rounded-full hover:text-white hover:bg-white/5"
        >
          Try now
        </button>
        <button
          type="button"
          onClick={onNavigateAbout}
          className="px-4 py-2 rounded-full hover:text-white hover:bg-white/5 uppercase"
        >
          About us
        </button>
      </nav>

      {user ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateProfile}
            className={`flex items-center gap-2 text-xs sm:text-sm font-semibold pl-1.5 pr-3 py-1.5 rounded-full transition-colors ${
              view === "profile"
                ? "bg-gradient-to-r from-[#1c6fe0] to-[#43aef0] text-white shadow-[0_0_16px_rgba(30,150,240,0.4)]"
                : "text-white/80 hover:bg-white/5"
            }`}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                className="w-6 h-6 rounded-full object-cover border border-white/25"
              />
            ) : (
              <span className="w-6 h-6 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[10px] font-bold">
                {(user.name || user.email || "?").trim().charAt(0).toUpperCase()}
              </span>
            )}
            Hi, {user.name || user.email}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="btn-outline-glow text-xs sm:text-sm font-bold uppercase tracking-wide px-4 sm:px-5 py-2.5 rounded-full"
          >
            Log out
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onNavigateAuth}
          className={`text-xs sm:text-sm font-bold uppercase tracking-wide px-4 sm:px-5 py-2.5 rounded-full transition-colors ${
            view === "auth"
              ? "bg-gradient-to-r from-[#1c6fe0] to-[#43aef0] text-white shadow-[0_0_16px_rgba(30,150,240,0.4)]"
              : "btn-outline-glow"
          }`}
        >
          Signup / Login
        </button>
      )}
    </header>
  );
}
