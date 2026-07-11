import client from "./client";

/**
 * Expected backend contract (adjust to match your FastAPI routes):
 *
 * POST /auth/signup   { name, email, password } -> { access_token, user: { id, name, email } }
 * POST /auth/login     { email, password }        -> { access_token, user: { id, name, email } }
 * GET  /auth/me         (Bearer token)              -> { id, name, email }
 *
 * If your backend uses different paths/field names, this is the only file
 * you need to edit — the rest of the app just calls these functions.
 */

export async function signupRequest(name, email, password) {
  const response = await client.post("/auth/signup", { name, email, password });
  return response.data;
}

export async function loginRequest(email, password) {
  const response = await client.post("/auth/login", { email, password });
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await client.get("/auth/me");
  return response.data;
}

export async function forgotPasswordRequest(email) {
  const response = await client.post("/auth/forgot-password", { email });
  return response.data;
}

export async function resetPasswordRequest(token, newPassword) {
  const response = await client.post("/auth/reset-password", {
    token,
    new_password: newPassword,
  });
  return response.data;
}

export async function verifyEmailRequest(token) {
  const response = await client.post("/auth/verify-email", { token });
  return response.data;
}

export async function resendVerificationRequest() {
  const response = await client.post("/auth/resend-verification");
  return response.data;
}
