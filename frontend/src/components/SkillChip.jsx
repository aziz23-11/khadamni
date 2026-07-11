import React from "react";

/**
 * Small pill used to display a single skill.
 * variant="good"  -> outlined white chip, used for matched skills
 * variant="warn"  -> outlined amber chip, used for missing skills / gaps
 */
export default function SkillChip({ label, variant = "good" }) {
  const styles =
    variant === "good"
      ? "border-[#8fd0ff]/40 text-[#cfe6ff] bg-[#1c6fe0]/10"
      : "border-amber-400/60 text-amber-300";

  return (
    <span className={`text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-full border ${styles}`}>
      {label}
    </span>
  );
}
