import type { House } from "../uy/house";
import type { View } from "../uy/Uy3D";

export type Shot = {
  kind: "hook" | "name" | "benefit" | "numbers" | "price" | "cta";
  img?: string;                // public/ ішіндегі фото (.jpg/.png) немесе видео (.mp4)
  view?: View;                 // фотоның орнына 3D үй (src/uy): "fly" | "build" | "door" | "roof" | "yard" | "rise" | "night"
  beats: number;               // ұзақтығы, соққымен: 1 соққы = 0.6 сек (ауысулар музыкаға дәл түседі)
  move?: "in" | "out" | "left" | "right" | "up" | "down"; // камераның қозғалысы
  pos?: string;                // көлденең фотоның қай жері көрінеді, "50% 40%"
  zoom?: number;               // қосымша жақындату: 1.2 = 20%
  focus?: [number, number];    // жақындағанда орнында қалатын нүкте (0–1): [0.5, 1] — бәрі жоғары жылжиды, төменгі зат жазудың үстіне шығады
  fit?: "full" | "card";       // card — көлденең не шағын фото: бұлдыр фон үстінде рамкада тұрады
  text?: string[];             // үлкен жазу, әр элемент — бір жол; *сөз* — акцент түс
  small?: string;              // астындағы кіші жазу
  pin?: [number, number];      // фотодағы нүкте (0–1): ненің туралы айтып тұрғанын көрсетеді
  items?: [number, string, string?][]; // numbers: [сан, атауы, жұрнағы]
  price?: string; old?: string;        // price: жаңа және ескі баға
  dark?: number;               // фотоны қарайту 0–0.8
};
export type Ad = {
  brand: string; tag: string;   // аты, бір жол түсіндірме
  accent: string; ink: string;  // екпін түс, қою фон түсі
  contact: string; note: string; // Instagram не телефон; ең астындағы кіші жазу
  house?: House;                // 3D үйдің сипаттамасы (view қолданылса)
  shots: Shot[];
};
export type Timing = { voice: boolean; duration: number; lines: { scene: string; s: number; e: number; words: { w: string; b: boolean; s: number; e: number }[] }[] };
