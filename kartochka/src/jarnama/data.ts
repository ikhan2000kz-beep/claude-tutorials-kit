// ← ТЕК ОСЫ ФАЙЛДЫ ауыстыр: тауардың аты, фотолар, жазулар. Берілмеген дерек болса, ойдан қоспай, оқушыдан сұра.
export type Shot = {
  kind: "hook" | "name" | "benefit" | "numbers" | "price" | "cta";
  img: string;                 // public/ ішіндегі фото (.jpg/.png) немесе видео (.mp4)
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
export const AD: { brand: string; tag: string; accent: string; ink: string; contact: string; note: string; shots: Shot[] } = {
  brand: "BEREKE",
  tag: "жаңа тұрғын үй",
  accent: "#FFB86B",
  ink: "#12151C",
  contact: "@adilkhaann_",
  note: "Үлгі жоба: үй мен сандар ойдан шығарылған",
  shots: [
    { kind: "hook", img: "jarnama/1.jpg", beats: 5, move: "in", text: ["Үйің осындай", "болса *ше?*"] },
    { kind: "name", img: "jarnama/2.jpg", beats: 5, move: "up" },
    { kind: "benefit", img: "jarnama/3.jpg", beats: 5, move: "in", text: ["Жарық", "*кіреберіс*"], small: "биік төбе, панорамалық терезе", pin: [0.44, 0.61], zoom: 1.2, focus: [0.4, 1] },
    { kind: "benefit", img: "jarnama/4.jpg", beats: 5, move: "right", text: ["Шатырда", "*терраса*"], small: "кешкі шайды осында ішесіз", pin: [0.52, 0.52], focus: [0.5, 1] },
    { kind: "benefit", img: "jarnama/5.jpg", beats: 5, move: "left", text: ["Балаларға", "*алаң*"], small: "көліксіз, қауіпсіз аула", pin: [0.52, 0.55], zoom: 1.08, focus: [0.5, 1] },
    { kind: "numbers", img: "jarnama/6.jpg", beats: 6, move: "up", items: [[3, "блок"], [15, "қабат"], [153, "пәтер"]] },
    { kind: "cta", img: "jarnama/7.jpg", beats: 7, move: "out", text: ["Пәтеріңді", "*таңда*"], small: "Директке «ҮЙ» деп жаз" },
  ],
};
