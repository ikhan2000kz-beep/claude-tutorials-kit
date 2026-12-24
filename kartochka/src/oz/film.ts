// ВИДЕОНЫҢ МАЗМҰНЫ — жаңа тақырыпқа осы файлды қайта жаз. Стильге (stil.ts) тиіспе.
import type { Scene } from "./types";
export const FILM: Scene[] = [
  { id: "hook", kind: "title", title: "Телефонға аз\nотырудың\n*3 жолы*" },
  { id: "one", kind: "point", n: 1, icon: "BellOff", title: "Дыбысын *өшір*", text: "Тек керек адамдардың хабары келсін" },
  { id: "two", kind: "point", n: 2, icon: "Moon", title: "Төсекке *алма*", text: "Түнде телефон басқа бөлмеде жатсын" },
  { id: "three", kind: "point", n: 3, icon: "BookOpen", title: "Орнына *кітап* қой", text: "Қолың телефонға созылса, бір бет оқы" },
  { id: "cta", kind: "cta", title: "Бүгін\n*бастап* көр", button: "Сақтап қой" },
];
