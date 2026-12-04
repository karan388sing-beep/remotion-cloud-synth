import React from "react";
import { Composition } from "remotion";
import { Synth } from "./Synth";
// 1080x1920 30 fps like production; renders at scale 0.5 (540x960) like the local lab renders
export const Root: React.FC = () => <Composition id="Synth" component={Synth} durationInFrames={90} fps={30} width={1080} height={1920} />;
