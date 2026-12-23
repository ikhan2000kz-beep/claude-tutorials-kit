// ← ТЕК ОСЫ ФАЙЛДЫ ауыстыр: үйдің аты, блоктары, түсі, жазулар (өрістері — ../jarnama/types.ts, house.ts). Сан мен бағаны ойдан қоспа, оқушыдан сұра.
import { Ad } from "../jarnama/types";

export const AD: Ad = {
  brand: "BEREKE",
  tag: "жаңа тұрғын үй",
  accent: "#FFB86B",
  ink: "#12151C",
  contact: "@adilkhaann_",
  note: "Үлгі жоба: үй мен сандар ойдан шығарылған",
  house: {
    blocks: [ // солдан оңға; терраса ең аласа блоктың шатырында
      { floors: 15, wall: "brick", color: "#8f6a57" },
      { floors: 9, wall: "panel", color: "#e9e6df", bays: [6, 4] },
      { floors: 12, wall: "brick", color: "#b59a86", bays: [4, 6] },
    ],
    trim: "#efe9df",
    terrace: true,
    playground: "#e8815f",
  },
  shots: [
    { kind: "hook", view: "fly", beats: 5, text: ["Үйің осындай", "болса *ше?*"] },
    { kind: "name", view: "build", beats: 6 },
    { kind: "benefit", view: "door", beats: 5, text: ["Жарық", "*кіреберіс*"], small: "биік төбе, панорамалық терезе" },
    { kind: "benefit", view: "roof", beats: 5, text: ["Шатырда", "*терраса*"], small: "кешкі шайды осында ішесіз" },
    { kind: "benefit", view: "yard", beats: 5, text: ["Балаларға", "*алаң*"], small: "көліксіз, қауіпсіз аула" },
    { kind: "numbers", view: "rise", beats: 6, dark: 0.42, items: [[3, "блок"], [15, "қабат"], [153, "пәтер"]] },
    { kind: "cta", view: "night", beats: 7, dark: 0.26, text: ["Пәтеріңді", "*таңда*"], small: "Директке «ҮЙ» деп жаз" },
  ],
};
