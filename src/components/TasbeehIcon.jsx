import React from "react";

// أيقونة السبحة بنفس أسلوب أيقونات التطبيق (خط رفيع)
export default function TasbeehIcon({ size = 22 }) {
  const beads = Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI / 2 + ((i + 1) * 2 * Math.PI) / 8;
    return [12 + 6.6 * Math.cos(a), 8.6 + 6.6 * Math.sin(a)];
  });
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {beads.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="1.25" />
      ))}
      <circle cx="12" cy="15.2" r="1.25" />
      <path d="M12 16.5v1.8M10.6 22l1.4-3.7 1.4 3.7" />
    </svg>
  );
}
