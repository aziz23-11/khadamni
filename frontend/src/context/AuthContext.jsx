import React, { createContext, useContext, useEffect, useState } from "react";
import { loginRequest, signupRequest, fetchCurrentUser } from "../api/auth";

const AuthContext = createContext(null);

const TOKEN_KEY = "khadamni_token";
const USER_KEY = "khadamni_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [checkingSession, setCheckingSession] = useState(!!token);

  // On mount, if we have a token but the backend might've expired it,
  // silently re-validate by fetching the current user.
  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      return;
    }
    fetchCurrentUser()
      .then((freshUser) => {
        setUser(freshUser);
        localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
      })
      .catch(() => {
        // Token invalid/expired — clear the stale session.
        setUser(null);
        setToken(null);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      })
      .finally(() => setCheckingSession(false));
    // Intentionally run only once on mount to validate any existing session.
  }, []); // eslint-disable-line

  function persistSession(data) {
    const nextUser = data.user || null;
    const nextToken = data.access_token || data.token || null;
    setUser(nextUser);
    setToken(nextToken);
    if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }

  async function login(email, password) {
    const data = await loginRequest(email, password);
    persistSession(data);
    return data.user;
  }

  async function signup(name, email, password) {
    const data = await signupRequest(name, email, password);
    persistSession(data);
    return data.user;
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  /** Patches the current user (e.g. after uploading an avatar or CV) without a full re-login. */
  function updateUser(nextUser) {
    setUser(nextUser);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        checkingSession,
        login,
        signup,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
