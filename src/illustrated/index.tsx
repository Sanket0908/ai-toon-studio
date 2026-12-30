import React from "react";
import {registerRoot,Composition} from "remotion";
import {IllustratedStory} from "./Story";
const Root=()=> <Composition id="IllustratedForestStory" component={IllustratedStory} fps={24} durationInFrames={528} width={1080} height={1920} />;
registerRoot(Root);
