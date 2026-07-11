import React from "react";
import ScoreRing from "./ScoreRing";
import SkillChip from "./SkillChip";

function matchLabel(percent) {
  if (percent >= 80) return "GREAT MATCH";
  if (percent >= 60) return "GOOD MATCH";
  if (percent >= 40) return "PARTIAL MATCH";
  return "WEAK MATCH";
}

export default function ResultsView({ result, jobTitle, onReset }) {
  const {
    final_score_percent,
    skill_score,
    experience_score,
    education_score,
    matched_skills = [],
    missing_skills = [],
    feedback,
  } = result;

  return (
    <div className="pb-16">
      <div className="dashed-box glass-badge inline-block px-4 py-2 rounded-md mb-4">
        <p className="text-white text-xs sm:text-sm tracking-[0.3em] uppercase">
          Results......
        </p>
      </div>

      {/* Score hero card */}
      <section className="glass-panel rounded-[28px] px-6 sm:px-10 py-8 sm:py-10 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
          <ScoreRing percent={Math.round(final_score_percent)} />
          <div className="flex-1">
            <p className="font-display text-white text-lg sm:text-xl mb-2">
              {matchLabel(final_score_percent)}
            </p>
            <h1 className="font-display text-white text-2xl sm:text-3xl leading-tight mb-3">
              {jobTitle ? jobTitle.toUpperCase() : "THIS JOB OFFER"}
            </h1>
            <p className="text-white/70 text-sm leading-relaxed">
              {missing_skills.length === 0
                ? "Your skills line up well with what this role asks for."
                : `Strong on core skills, with ${missing_skills.length} gap${
                    missing_skills.length > 1 ? "s" : ""
                  } worth addressing before applying.`}
            </p>
          </div>
        </div>

        {/* Sub-scores */}
        <div className="grid grid-cols-3 gap-3 mt-8">
          <div className="border border-white/15 rounded-md py-4 text-center bg-white/5">
            <p className="text-[11px] uppercase tracking-widest text-white/50 mb-1">Skills</p>
            <p className="font-display text-xl text-white">{Math.round(skill_score)}%</p>
          </div>
          <div className="border border-white/15 rounded-md py-4 text-center bg-white/5">
            <p className="text-[11px] uppercase tracking-widest text-white/50 mb-1">Experience</p>
            <p className="font-display text-xl text-white">{Math.round(experience_score)}%</p>
          </div>
          <div className="border border-white/15 rounded-md py-4 text-center bg-white/5">
            <p className="text-[11px] uppercase tracking-widest text-white/50 mb-1">Education</p>
            <p className="font-display text-xl text-white">{Math.round(education_score)}%</p>
          </div>
        </div>
      </section>

      <hr className="border-white/10 mb-6" />

      {/* Matched / Missing skills */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-display text-white text-base tracking-wide mb-3">Strong Points</p>
          <div className="flex flex-wrap gap-2">
            {matched_skills.length > 0 ? (
              matched_skills.map((skill) => <SkillChip key={skill} label={skill} variant="good" />)
            ) : (
              <p className="text-sm text-white/40">No directly matched skills found.</p>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <p className="font-display text-white text-base tracking-wide mb-3">Gaps To Address</p>
          <div className="flex flex-wrap gap-2">
            {missing_skills.length > 0 ? (
              missing_skills.map((skill) => <SkillChip key={skill} label={skill} variant="warn" />)
            ) : (
              <p className="text-sm text-white/40">No major gaps found.</p>
            )}
          </div>
        </div>
      </div>

      {/* LLM feedback */}
      {feedback && (
        <div className="glass-panel rounded-2xl p-5 text-sm text-white/70 leading-relaxed mb-6 whitespace-pre-line">
          {feedback}
        </div>
      )}

      <button
        type="button"
        onClick={onReset}
        className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full"
      >
        Analyze another offer
      </button>
    </div>
  );
}
