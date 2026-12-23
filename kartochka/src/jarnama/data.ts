// ← ТЕК ОСЫ ФАЙЛДЫ ауыстыр: тауардың аты, фотолар, жазулар (өрістердің мағынасы — types.ts). Берілмеген дерек болса, ойдан қоспай, оқушыдан сұра.
import { Ad } from "./types";

export const AD: Ad = {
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
