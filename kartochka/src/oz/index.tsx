// Өз стилің: npx remotion render src/oz/index.tsx Oz out/видео.mp4
import { Composition, Still, registerRoot } from "remotion";
import { CUTS, DUR, Oz, OzCover } from "./Oz";
registerRoot(() => (
  <>
    <Composition id="Oz" component={Oz} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DUR * 30)} defaultProps={{ cuts: CUTS }} />
    <Still id="OzCover" component={OzCover} width={1080} height={1920} />
  </>
));
