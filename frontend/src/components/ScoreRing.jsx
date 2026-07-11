import React from "react";

/**
 * Circular progress ring showing the final compatibility score.
 * Styled to match the KHADAMNI dark, high-contrast theme.
 */
export default function ScoreRing({ percent }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  // Color shifts with score: red-ish below 40, amber 40-69, light blue 70+
  const color = percent >= 70 ? "#8fd0ff" : percent >= 40 ? "#D97706" : "#DC2626";

  return (
    <svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label={`Compatibility score ${percent} percent`}>
      <circle cx="52" cy="52" r={radius} fill="none" stroke="rgba(150,195,255,0.18)" strokeWidth="8" />
      <circle
        cx="52"
        cy="52"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 52 52)"
      />
      <text x="52" y="48" textAnchor="middle" fontSize="24" fontWeight="800" fill="#FFFFFF" fontFamily="Archivo Black, Impact, sans-serif">
        {percent}%
      </text>
      <text x="52" y="67" textAnchor="middle" fontSize="10" letterSpacing="2" fill="rgba(255,255,255,0.5)">
        MATCH
      </text>
    </svg>
  );
}
