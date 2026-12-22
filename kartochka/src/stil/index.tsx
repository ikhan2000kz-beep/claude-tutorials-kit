// Стильдер кірісі: npx remotion render src/stil/index.tsx <Karta|Taqta|Mult|Premium|Qagaz|Qaryndash> out/видео.mp4
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DUR, FontGate } from "./base";
import { Karta } from "./Karta";
import { Taqta } from "./Taqta";
import { Mult } from "./Mult";
import { Premium } from "./Premium";
import { Qagaz } from "./Qagaz";
import { Qaryndash } from "./Qaryndash";
const gate = (C: React.FC): React.FC => () => <FontGate><C /></FontGate>;
const list: [string, React.FC][] = [["Karta", gate(Karta)], ["Taqta", gate(Taqta)], ["Mult", gate(Mult)], ["Premium", gate(Premium)], ["Qagaz", gate(Qagaz)], ["Qaryndash", gate(Qaryndash)]];
registerRoot(() => <>{list.map(([id, c]) => <Composition key={id} id={id} component={c} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DUR * 30)} />)}</>);
