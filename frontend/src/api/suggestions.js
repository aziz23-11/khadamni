import client from "./client";

/**
 * Live job postings scored against the user's saved CV, sorted best-match
 * first: [{ title, company_name, location, remote, url, tags,
 * final_score_percent, matched_skills, missing_skills }]
 * Requires the user to be logged in AND have a saved CV.
 */
export async function fetchMySuggestions() {
  const response = await client.get("/suggestions/me");
  return response.data;
}
