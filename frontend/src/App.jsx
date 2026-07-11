import React, { useEffect, useState } from "react";
import UploadForm from "./components/UploadForm";
import ResultsView from "./components/ResultsView";
import NavBar from "./components/NavBar";
import AuthPage from "./components/AuthPage";
import ProfilePage from "./components/ProfilePage";
import ResetPasswordPage from "./components/ResetPasswordPage";
import VerifyEmailPage from "./components/VerifyEmailPage";
import Footer from "./components/Footer";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Reset-password and verify-email links from emails land on "/" with query
// params like ?view=reset-password&token=xyz — read that once on first load,
// before any other view state is set up.
function readDeepLinkFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("view");
  const token = params.get("token");
  if ((view === "reset-password" || view === "verify-email") && token) {
    return { view, token };
  }
  return null;
}

function AppShell() {
  const deepLink = useState(() => readDeepLinkFromUrl())[0];
  const [view, setView] = useState(deepLink ? deepLink.view : "home"); // "home" | "auth" | "profile" | "reset-password" | "verify-email"
  const [result, setResult] = useState(null);
  const [pendingScrollTarget, setPendingScrollTarget] = useState(null);
  const { user, logout, checkingSession } = useAuth();

  function goHome() {
    // Clear any ?view=...&token=... from the URL once we're done with it,
    // so refreshing the page doesn't re-trigger the same deep link.
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    setView("home");
  }

  function handleLogout() {
    logout();
    setView("home");
  }

  // "Try now" / "About us" in the navbar need to land on a section that only
  // exists in the "home" view. If we're elsewhere (auth/profile, or the
  // results screen), switch to home first, then scroll once that section
  // has actually mounted.
  function goToSection(id, { resetResult = false } = {}) {
    if (resetResult) setResult(null);
    setView("home");
    setPendingScrollTarget(id);
  }

  useEffect(() => {
    if (view !== "home" || !pendingScrollTarget) return;
    const el = document.getElementById(pendingScrollTarget);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    setPendingScrollTarget(null);
  }, [view, result, pendingScrollTarget]);

  return (
    <div className="min-h-screen px-4 sm:px-8 py-6">
      <div className="max-w-5xl mx-auto">
        <NavBar
          view={view}
          user={user}
          onNavigateHome={goHome}
          onNavigateAuth={() => setView("auth")}
          onNavigateProfile={() => setView("profile")}
          onNavigateTryNow={() => goToSection("job-offer-section", { resetResult: true })}
          onNavigateAbout={() => goToSection("about-section")}
          onLogout={handleLogout}
        />

        {checkingSession ? (
          <p className="text-sm text-white/50 py-16 text-center">Loading...</p>
        ) : view === "reset-password" ? (
          <ResetPasswordPage token={deepLink.token} onDone={goHome} />
        ) : view === "verify-email" ? (
          <VerifyEmailPage token={deepLink.token} onDone={goHome} />
        ) : view === "auth" ? (
          <AuthPage onSuccess={goHome} onCancel={goHome} />
        ) : view === "profile" ? (
          <ProfilePage onCancel={goHome} />
        ) : (
          <>
            {result ? (
              <ResultsView result={result} onReset={() => setResult(null)} />
            ) : (
              <UploadForm onResult={setResult} />
            )}
            <Footer />
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
