import React from "react";
import { activeWordIndex } from "../lib/lipsync";
import type { TimelineLine } from "../lib/types";

const FONT = "'Kohinoor Devanagari', 'Noto Sans Devanagari', 'Noto Sans Kannada', 'Arial Rounded MT Bold', sans-serif";

export const Captions: React.FC<{ line?: TimelineLine; speakerName?: string; t: number }> = ({ line, speakerName, t }) => {
  if (!line) return null;
  const current = activeWordIndex(line, t);
  const words = line.words.length ? line.words.map((w) => w.text) : [line.text];

  return (
    <div style={{ position: "absolute", top: 380, left: 70, right: 70, textAlign: "center", fontFamily: FONT }}>
      {speakerName && (
        <div style={{ display: "inline-block", background: "#222", color: "#FFD54F", fontSize: 40, fontWeight: 800, padding: "6px 22px", borderRadius: 16, marginBottom: 14 }}>
          {speakerName}
        </div>
      )}
      <div style={{ background: "rgba(255,255,255,0.94)", borderRadius: 32, padding: "26px 30px", boxShadow: "0 10px 0 rgba(0,0,0,0.18)" }}>
        {words.map((w, i) => (
          <span
            key={i}
            style={{
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.35,
              color: i === current ? "#E53935" : "#1B1B1B",
              display: "inline-block",
              transform: i === current ? "scale(1.12)" : "none",
              margin: "0 8px",
            }}
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Hook: React.FC<{ text: string; t: number }> = ({ text, t }) => (
  <div
    style={{
      position: "absolute",
      top: 130,
      left: 0,
      right: 0,
      textAlign: "center",
      fontFamily: FONT,
      fontSize: 72,
      fontWeight: 900,
      color: "#fff",
      WebkitTextStroke: "3px #111",
      textShadow: "0 8px 0 #111",
      transform: `scale(${Math.min(1, 0.6 + t * 1.5)})`,
    }}
  >
    {text}
  </div>
);
