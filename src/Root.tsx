import React from "react";
import { Composition } from "remotion";
import { Short } from "./compositions/Short";
import type { ShortProps } from "./lib/types";

const FPS = 30;

const emptyProps: ShortProps = {
  script: { id: "", title: "", background: "livingroom", languages: ["hi"], hook: { hi: "" }, cast: {}, lines: [] },
  timeline: { lang: "hi", duration: 3, lines: [] },
};

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 3}
    defaultProps={emptyProps}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(props.timeline.duration * FPS) })}
  />
);
