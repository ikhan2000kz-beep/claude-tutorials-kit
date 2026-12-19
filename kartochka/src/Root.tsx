import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./Cover";
import { Reel } from "./Video";
import { DURATION } from "./ui";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
