import React from "react";
import { AbsoluteFill } from "remotion";

const LivingRoom: React.FC = () => (
  <svg viewBox="0 0 1080 1920" width="1080" height="1920">
    <rect width="1080" height="1920" fill="#F6D7A7" />
    <rect y="1380" width="1080" height="540" fill="#B5835A" />
    {Array.from({ length: 6 }).map((_, i) => (
      <line key={i} x1={i * 200} y1="1380" x2={i * 200 - 120} y2="1920" stroke="#9C6E48" strokeWidth="4" />
    ))}
    <rect x="620" y="300" width="340" height="420" rx="10" fill="#9ED3F0" stroke="#fff" strokeWidth="18" />
    <line x1="790" y1="300" x2="790" y2="720" stroke="#fff" strokeWidth="12" />
    <rect x="120" y="360" width="240" height="180" rx="8" fill="#E9B872" stroke="#7A4E2D" strokeWidth="14" />
    <circle cx="240" cy="450" r="48" fill="#F2A93B" />
    <rect x="80" y="1120" width="920" height="300" rx="60" fill="#7E57C2" />
    <rect x="80" y="1040" width="920" height="140" rx="60" fill="#9575CD" />
  </svg>
);

const BACKGROUNDS: Record<string, React.FC> = { livingroom: LivingRoom };

export const Background: React.FC<{ kind: string }> = ({ kind }) => {
  const Bg = BACKGROUNDS[kind] ?? LivingRoom;
  return (
    <AbsoluteFill>
      <Bg />
    </AbsoluteFill>
  );
};
