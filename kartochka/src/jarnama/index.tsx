import { Composition, Still, registerRoot } from "remotion";
import { film } from "./Jarnama";
import { AD } from "./data";
import timing from "./timing.json";
import { AD as UY } from "../uy/data";
import uyTiming from "../uy/timing.json";
import { Timing } from "./types";

// Jarnama — фотодан жарнама, Uy — 3D тұрғын үй
const ALL = [{ id: "Jarnama", ...film(AD, timing as Timing) }, { id: "Uy", ...film(UY, uyTiming as Timing) }];
registerRoot(() => (
  <>
    {ALL.map((x) => <Composition key={x.id} id={x.id} component={x.Film} width={1080} height={1920} fps={30} durationInFrames={Math.round(x.DUR * 30)} defaultProps={{ cuts: x.CUTS }} />)}
    {ALL.map((x) => <Still key={x.id} id={`${x.id}Cover`} component={x.Cover} width={1080} height={1920} />)}
  </>
));
