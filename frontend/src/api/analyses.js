import client from "./client";

/**
 * Returns the logged-in user's past analyses, newest first:
 * [{ id, job_title, final_score, matched_skills, missing_skills, feedback, created_at }]
 * Requires an auth token (attached automatically by the shared client).
 */
export async function fetchMyAnalyses() {
  const response = await client.get("/analyses/me");
  return response.data;
}
