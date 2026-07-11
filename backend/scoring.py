from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


#Skill overlap via cosine similarity

def vectorize_skills(skills: list, vocabulary: list) -> np.ndarray:
    return np.array([[1 if skill in skills else 0 for skill in vocabulary]])

def skill_similarity(cv_skills: list, job_skills: list) -> float:
    vocabulary = list(set(cv_skills) | set(job_skills))
    cv_vector = vectorize_skills(cv_skills, vocabulary)
    job_vector = vectorize_skills(job_skills, vocabulary)
    return float(cosine_similarity(cv_vector, job_vector)[0][0])

#Combining sub-scores into a final score
def compute_final_score(cv_profile: dict, job_profile: dict) -> dict:
    skill_score = skill_similarity(cv_profile["skills"], job_profile["skills"])
    exp_required = job_profile.get("experience_years") or 0
    exp_candidate = cv_profile.get("experience_years") or 0
    experience_score = min(exp_candidate / exp_required, 1.0) if exp_required else 1.0
    education_score = min(cv_profile["education_level"] /
    max(job_profile["education_level"], 1), 1.0)
    # Weights are tunable — skills matter most for a technical role
    final_score = (0.6 * skill_score) + (0.3 * experience_score) + (0.1 *education_score)
    return {
    "final_score_percent": round(final_score * 100, 1),
    "skill_score": round(skill_score * 100, 1),
    "experience_score": round(experience_score * 100, 1),
    "education_score": round(education_score * 100, 1),
    "matched_skills": list(set(cv_profile["skills"]) & set(job_profile["skills"])),
    "missing_skills": list(set(job_profile["skills"]) - set(cv_profile["skills"])),
 }

