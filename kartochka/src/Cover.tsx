import React from "react";
import { AbsoluteFill } from "remotion";
import { Background, Card, ClaudeIcon, C, FONT, Watermark } from "./ui";
import * as A from "./art";

const T: React.FC<{ Art: React.FC<{ t?: number }>; x: number; y: number; w: number; r: number }> = ({ Art, x, y, w, r }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - (w * 0.625) / 2, width: w, height: w * 0.625, rotate: `${r}deg` }}>
    <Card radius={22} style={{ width: "100%", height: "100%" }}>
      <Art t={0.3} />
    </Card>
  </div>
);

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <T Art={A.Marker} x={300} y={1180} w={470} r={-7} />
    <T Art={A.OldCartoon} x={790} y={1150} w={470} r={6} />
    <T Art={A.Coffee} x={540} y={1400} w={620} r={-1} />
    <ClaudeIcon y={420} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 560, textAlign: "center", fontFamily: FONT, color: C.ink }}>
      <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1.18 }}>
        Мультфильмді
        <br />
        <span style={{ background: C.green, color: "#fff", padding: "0 22px", borderRadius: 22 }}>тегін</span> жаса
      </div>
      <div style={{ fontSize: 50, fontWeight: 600, color: "#6a6a70", marginTop: 34 }}>Claude + 1 скилл · 99 стиль</div>
    </div>
    <Watermark top={1680} />
  </AbsoluteFill>
);
