import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { Assembly, Model, times } from "./engine";
import { DRON } from "./Dron";
import { BURGER } from "./Burger";
import { KIIZ_UI } from "./KiizUi";

// ← жаңа зат: файлын import жасап, осы тізімге қос
const ALL = ([["Dron", DRON], ["Burger", BURGER], ["KiizUi", KIIZ_UI]] as [string, Model][]).map(([id, m]) => ({
  id, frames: Math.round(times(m).dur * 30), film: () => <Assembly m={m} />, cover: () => <Assembly m={m} still />,
}));
registerRoot(() => (
  <>
    {ALL.map((x) => (
      <React.Fragment key={x.id}>
        <Composition id={x.id} component={x.film} width={1080} height={1920} fps={30} durationInFrames={x.frames} />
        <Still id={`${x.id}Cover`} component={x.cover} width={1080} height={1920} />
      </React.Fragment>
    ))}
  </>
));
