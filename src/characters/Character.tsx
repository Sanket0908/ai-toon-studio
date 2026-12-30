import React from "react";
import type { Look } from "../lib/types";

type Props = {
  look: Look;
  x: number;
  facing: 1 | -1;
  mouth: number;
  talking: boolean;
  frame: number;
  seed: number;
};

const Hair: React.FC<{ look: Look }> = ({ look }) => {
  switch (look.hairStyle) {
    case "receding":
      return <path d="M112 118 Q120 52 200 48 Q280 52 288 118 Q270 86 240 80 Q200 92 160 80 Q130 86 112 118Z" fill={look.hair} />;
    case "spiky":
      return (
        <path
          d="M108 120 L118 60 L140 84 L150 38 L176 74 L196 30 L216 72 L244 36 L252 82 L280 56 L292 120 Q260 80 200 82 Q140 80 108 120Z"
          fill={look.hair}
        />
      );
    case "bun":
      return (
        <g fill={look.hair}>
          <circle cx="200" cy="40" r="34" />
          <path d="M106 140 Q104 50 200 50 Q296 50 294 140 Q280 90 200 88 Q120 90 106 140Z" />
        </g>
      );
    default:
      return <path d="M108 120 Q112 50 200 48 Q288 50 292 120 Q260 84 200 84 Q140 84 108 120Z" fill={look.hair} />;
  }
};

export const Character: React.FC<Props> = ({ look, x, facing, mouth, talking, frame, seed }) => {
  const bob = Math.sin((frame + seed * 13) / 9) * (talking ? 6 : 2.5);
  const blink = (frame + seed * 37) % 110 < 4;
  const arm = talking ? Math.sin((frame + seed) / 5) * 22 - 25 : -6;
  const bodyW = look.belly ? 190 : 160;
  const scale = 1.55 * look.height;

  return (
    <svg
      viewBox="0 0 400 720"
      width={400 * scale}
      height={720 * scale}
      style={{
        position: "absolute",
        left: x - 200 * scale,
        bottom: 150,
        transform: `translateY(${-bob}px) scaleX(${facing})`,
        filter: talking ? "drop-shadow(0 0 24px rgba(255,255,255,0.55))" : "none",
      }}
    >
      <ellipse cx="200" cy="708" rx="130" ry="12" fill="rgba(0,0,0,0.25)" />
      <rect x="148" y="500" width="44" height="200" rx="18" fill={look.pants} />
      <rect x="208" y="500" width="44" height="200" rx="18" fill={look.pants} />
      <g transform={`rotate(${-arm} 112 300)`}>
        <rect x="92" y="290" width="40" height="170" rx="20" fill={look.shirt} />
        <circle cx="112" cy="468" r="22" fill={look.skin} />
      </g>
      <g transform={`rotate(${arm * 0.6} 288 300)`}>
        <rect x="268" y="290" width="40" height="170" rx="20" fill={look.shirt} />
        <circle cx="288" cy="468" r="22" fill={look.skin} />
      </g>
      <rect x={200 - bodyW / 2} y="270" width={bodyW} height="260" rx="60" fill={look.shirt} />
      <rect x="180" y="232" width="40" height="50" fill={look.skin} />
      <circle cx="200" cy="150" r="96" fill={look.skin} />
      <ellipse cx="104" cy="160" rx="14" ry="22" fill={look.skin} />
      <ellipse cx="296" cy="160" rx="14" ry="22" fill={look.skin} />
      <Hair look={look} />
      {look.bindi && <circle cx="200" cy="108" r="6" fill="#D81B60" />}
      <path d="M140 118 Q160 108 180 118" stroke="#222" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M220 118 Q240 108 260 118" stroke="#222" strokeWidth="6" fill="none" strokeLinecap="round" />
      {blink ? (
        <>
          <line x1="146" y1="146" x2="178" y2="146" stroke="#222" strokeWidth="6" strokeLinecap="round" />
          <line x1="222" y1="146" x2="254" y2="146" stroke="#222" strokeWidth="6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="162" cy="146" rx="15" ry="18" fill="#fff" />
          <ellipse cx="238" cy="146" rx="15" ry="18" fill="#fff" />
          <circle cx="166" cy="148" r="8" fill="#222" />
          <circle cx="242" cy="148" r="8" fill="#222" />
        </>
      )}
      {look.glasses && (
        <g stroke="#333" strokeWidth="5" fill="none">
          <circle cx="162" cy="146" r="28" />
          <circle cx="238" cy="146" r="28" />
          <line x1="190" y1="146" x2="210" y2="146" />
        </g>
      )}
      <path d="M200 160 Q192 184 204 188" stroke="rgba(0,0,0,0.35)" strokeWidth="4" fill="none" />
      <ellipse cx="200" cy="212" rx="26" ry={4 + mouth * 20} fill="#5A1A1A" />
      {mouth > 0.4 && <ellipse cx="200" cy={214 + mouth * 8} rx="14" ry={mouth * 7} fill="#E57373" />}
      {look.mustache && <path d="M164 198 Q182 184 200 194 Q218 184 236 198 Q218 206 200 200 Q182 206 164 198Z" fill="#222" />}
    </svg>
  );
};
