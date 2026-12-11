export type Week13Locale = "tr" | "en";
export type DesignChoice = [number, number, number];

export const DESIGN_GAME_ID = "week-13-design-and-test-v1";
export const designParts = {
  wheels: [{ tr: "Yol", en: "Road" }, { tr: "Arazi", en: "Off-road" }, { tr: "Palet", en: "Tracks" }],
  motors: [{ tr: "Ekonomik", en: "Economic" }, { tr: "Dengeli", en: "Balanced" }, { tr: "Güçlü", en: "Powerful" }],
  bodies: [{ tr: "Açık kasa", en: "Open cargo" }, { tr: "Darbeye dayanıklı", en: "Shock-resistant" }, { tr: "Su geçirmez", en: "Waterproof" }],
} as const;

export const designTasks = [
  { id: "soft-sand", icon: "sand", goal: { tr: "Hafif bir araçla yumuşak kumda uzun bir yol katet.", en: "Travel a long distance across soft sand with a light vehicle." }, wheels: [2], motor: 0, bodies: [0], terrain: "sand" },
  { id: "rocky-load", icon: "rock", goal: { tr: "Kırılgan bir yükü kısa ve kayalık bir yoldan taşı.", en: "Carry a fragile load along a short, rocky route." }, wheels: [1, 2], motor: 2, bodies: [1], terrain: "rock" },
  { id: "asphalt-load", icon: "box", goal: { tr: "Kırılgan bir yükü asfalt yolda uzak bir noktaya ulaştır.", en: "Deliver a fragile load to a distant point on an asphalt road." }, wheels: [0, 1], motor: 0, bodies: [1], terrain: "road" },
  { id: "steep-hill", icon: "hill", goal: { tr: "Hafif bir araçla kısa fakat dik bir yokuşu aş.", en: "Climb a short but steep hill with a light vehicle." }, wheels: [1, 2], motor: 2, bodies: [0], terrain: "hill" },
  { id: "wet-ground", icon: "rain", goal: { tr: "Islak arazide orta mesafeli bir yolculuk yap ve yükünü kuru tut.", en: "Take a medium-distance trip over wet ground and keep the load dry." }, wheels: [1, 2], motor: 1, bodies: [2], terrain: "rain" },
] as const;

export type DesignTask = (typeof designTasks)[number];
