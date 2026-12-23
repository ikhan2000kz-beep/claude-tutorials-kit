import { Composition, Still, registerRoot } from "remotion";
import { CUTS, DUR, Jarnama, JarnamaCover } from "./Jarnama";

registerRoot(() => (
  <>
    <Composition id="Jarnama" component={Jarnama} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUR * 30)} defaultProps={{ cuts: CUTS }} />
    <Still id="JarnamaCover" component={JarnamaCover} width={1080} height={1920} />
  </>
));
