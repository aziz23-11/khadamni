import client from "./client";

/**
 * Sends the CV file + job offer text to the backend /analyze endpoint
 * and returns the structured result:
 * { final_score_percent, skill_score, experience_score, education_score,
 *   matched_skills, missing_skills, feedback }
 */
export async function submitAnalysis(cvFile, jobText) {
  const formData = new FormData();
  if (cvFile) formData.append("cv_file", cvFile);
  formData.append("job_text", jobText);

  const response = await client.post("/analyze", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}

/**
 * Best-effort job offer fetch from a LinkedIn URL (Step 1, bonus feature).
 * Backend should return { job_text: "..." } on success, or a 4xx/5xx on failure —
 * the caller is responsible for falling back to manual paste if this throws.
 */
export async function fetchJobFromUrl(url) {
  const response = await client.post("/fetch-job", { url });
  return response.data.job_text;
}
