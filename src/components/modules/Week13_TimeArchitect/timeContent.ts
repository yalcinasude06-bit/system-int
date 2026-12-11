export type Week13Locale = "tr" | "en";
export type TimeCase = {
  id: string; name: { tr: string; en: string }; icon: string; days: number; durations: number[]; deps: number[][]; release: number[]; order: number[]; initial: number[]; crew?: [number, number]; color: string;
};

export const TIME_GAME_ID = "week-13-time-architect-v1";
export const timeTaskNames = [
  { tr: "Temel", en: "Foundation" }, { tr: "Duvar", en: "Walls" }, { tr: "Çatı", en: "Roof" }, { tr: "Elektrik", en: "Electricity" }, { tr: "Bahçe", en: "Garden" },
] as const;

export const timeCases: TimeCase[] = [
  { id: "small-house", name: { tr: "Küçük ev", en: "Small house" }, icon: "house", days: 6, durations: [2, 2, 2, 2], deps: [[], [0], [1], [1]], release: [0, 0, 0, 0], order: [2, 0, 3, 1], initial: [1, 0, 2, 1], color: "#b1d7c7" },
  { id: "workshop", name: { tr: "Atölye", en: "Workshop" }, icon: "workshop", days: 7, durations: [1, 3, 2, 2], deps: [[], [0], [1], [1]], release: [0, 0, 0, 5], order: [3, 1, 0, 2], initial: [2, 0, 1, 0], color: "#b5c9eb" },
  { id: "clinic", name: { tr: "Klinik", en: "Clinic" }, icon: "clinic", days: 7, durations: [2, 2, 3, 2], deps: [[], [0], [1], [1]], release: [0, 0, 4, 0], order: [1, 3, 2, 0], initial: [1, 1, 0, 2], color: "#f0c9b6" },
  { id: "school", name: { tr: "Okul", en: "School" }, icon: "school", days: 8, durations: [2, 2, 2, 3, 2], deps: [[], [0], [1], [1], [0]], release: [1, 0, 0, 0, 0], crew: [2, 4], order: [4, 2, 0, 3, 1], initial: [0, 2, 2, 1, 4], color: "#e7c5ea" },
  { id: "station", name: { tr: "İstasyon", en: "Station" }, icon: "station", days: 7, durations: [1, 2, 3, 2, 2], deps: [[], [0], [1], [1], [0]], release: [0, 0, 4, 0, 0], crew: [2, 4], order: [3, 4, 1, 0, 2], initial: [2, 1, 0, 0, 4], color: "#b6d8e8" },
];
