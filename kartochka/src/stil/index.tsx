// Стильдер кірісі: npx remotion render src/stil/index.tsx <Karta|Taqta|Mult> out/видео.mp4
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DUR, FontGate } from "./base";
import { Karta } from "./Karta";
import { Taqta } from "./Taqta";
import { Mult } from "./Mult";
const gate = (C: React.FC): React.FC => () => <FontGate><C /></FontGate>;
const list: [string, React.FC][] = [["Karta", gate(Karta)], ["Taqta", gate(Taqta)], ["Mult", gate(Mult)]];
registerRoot(() => <>{list.map(([id, c]) => <Composition key={id} id={id} component={c} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DUR * 30)} />)}</>);
