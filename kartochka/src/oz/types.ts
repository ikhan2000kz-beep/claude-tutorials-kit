import type { icons } from "lucide-react";
/** [фон, жазу, белгі, екпін] — төрт түс бір-бірінен анық бөлінсін */
export type Tone = [string, string, string, string];
export type Stil = {
  name: string;
  tones: Tone[];               // 2–3 үйлесім: сахналар кезекпен ауысады
  head: "Onest" | "Montserrat" | "Rubik" | "Oswald" | "Nunito" | "Inter" | "Bitter" | "Lora" | "PT Serif" | "Caveat"; // тақырып қаріпі
  headWeight: number;          // 400–900
  upper: boolean;              // тақырып БАС ӘРІППЕН
  body: Stil["head"];          // кіші жазу қаріпі
  align: "sol" | "orta";       // жазу солдан не ортадан
  symbol: "kun" | "shanyraq" | "gul" | "juldyz" | "tamshy" | "tabaq" | "sharshy" | "jurek" | "logo"; // бүкіл видеода жүретін белгі
  logo?: string;               // symbol: "logo" болса — public/ ішіндегі мөлдір png
  face: boolean;               // белгінің көзі мен күлкісі бар (кейіпкер)
  decor: "tolqyn" | "saule" | "nukte" | "tor" | "oyu" | "juldyzsha" | "joq"; // фондағы өрнек
  panel: "tutas" | "syzyq" | "stiker" | "aynek"; // батырма, тізім, белгі қорабы
  radius: number;              // қораптың бұрышы: 0 — үшкір, 60 — дөңгелек
  hl: "tus" | "boyau" | "syzyq"; // *маңызды сөз*: басқа түс, маркермен боялған, асты сызылған
  letters: "koterilu" | "tusu" | "teru" | "zum" | "syrgu"; // жазу қалай шығады
  cut: "tolqyn" | "shenber" | "syrgu" | "jolaq" | "zum";   // сахна қалай ауысады
  grain: boolean;              // қағаз түйіршігі
  mark: string;                // су белгісі, "@atyn"; бос болса шықпайды
};
export type Icon = keyof typeof icons; // lucide.dev/icons — аты PascalCase: BookOpen, Moon, Coffee
export type Scene = {
  id: string;                  // дауыс болса, oz/script.txt ішіндегі [id]-мен бірдей
  kind: "title" | "point" | "list" | "number" | "photo" | "quote" | "cta";
  title: string;               // \n — жаңа жол, *сөз* — екпін
  text?: string;               // кіші жазу, 1–2 жол
  icon?: Icon;                 // белгінің ішіндегі сурет (title, point, quote, cta); жазылса, кейіпкердің беті көрінбейді
  n?: number;                  // point: нөмірі
  items?: [Icon, string][];    // list: 3–4 жол
  value?: number; unit?: string; // number: сан мен өлшемі
  img?: string;                // photo: public/ ішіндегі сурет
  button?: string;             // cta: батырма
  tone?: number;               // қай үйлесім (жазбасаң, кезекпен)
  sec?: number;                // ұзақтығы (жазбасаң, оқуға жететіндей өзі есептейді)
};
