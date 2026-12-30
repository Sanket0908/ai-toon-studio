import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import charactersJson from "../../config/characters.json";
import { Character } from "../characters/Character";
import { Background } from "../components/Background";
import { Captions, Hook } from "../components/Captions";
import { activeLine, mouthOpenness } from "../lib/lipsync";
import type { CharacterDef, ShortProps } from "../lib/types";

const CHARACTERS = charactersJson as unknown as Record<string, CharacterDef>;

const slotX = (i: number, n: number) => (1080 / (n + 1)) * (i + 1);

export const Short: React.FC<ShortProps> = ({ script, timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const line = activeLine(timeline.lines, t);
  const roles = Object.keys(script.cast);
  const speaker = line && CHARACTERS[script.cast[line.speaker]];

  return (
    <AbsoluteFill>
      <Background kind={script.background} />
      {timeline.lines.map((l, i) => (
        <Sequence key={i} from={Math.round(l.start * fps)}>
          <Audio src={staticFile(l.audio)} />
        </Sequence>
      ))}
      {roles.map((role, i) => {
        const talking = line?.speaker === role;
        return (
          <Character
            key={role}
            look={CHARACTERS[script.cast[role]].look}
            x={slotX(i, roles.length)}
            facing={i < roles.length / 2 ? 1 : -1}
            mouth={talking ? mouthOpenness(line, t) : 0}
            talking={talking}
            frame={frame}
            seed={i + 1}
          />
        );
      })}
      <Hook text={script.hook[timeline.lang]} t={t} />
      <Captions line={line} speakerName={speaker?.name[timeline.lang]} t={t} />
    </AbsoluteFill>
  );
};
