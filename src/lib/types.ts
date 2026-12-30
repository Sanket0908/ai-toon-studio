export type Lang = "hi" | "en" | "kn";

export type Look = {
  skin: string;
  hair: string;
  hairStyle: "receding" | "spiky" | "bun" | "short";
  shirt: string;
  pants: string;
  height: number;
  mustache?: boolean;
  glasses?: boolean;
  bindi?: boolean;
  belly?: boolean;
};

export type CharacterDef = {
  name: Record<string, string>;
  look: Look;
};

export type Script = {
  id: string;
  title: string;
  background: string;
  languages: Lang[];
  hook: Record<string, string>;
  cast: Record<string, string>;
  lines: { speaker: string; text: Record<string, string>; pauseAfter?: number }[];
};

export type Word = { text: string; start: number; end: number };

export type TimelineLine = {
  speaker: string;
  text: string;
  audio: string;
  start: number;
  duration: number;
  words: Word[];
};

export type Timeline = { lang: Lang; duration: number; lines: TimelineLine[] };

export type ShortProps = { script: Script; timeline: Timeline };
