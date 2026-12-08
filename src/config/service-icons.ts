export const SERVICE_ICON_OPTIONS = [
  { key: "palette", labelAr: "ألوان وهوية (Palette)" },
  { key: "megaphone", labelAr: "سوشيال وإعلانات (Megaphone)" },
  { key: "film", labelAr: "فيديو وموشن (Film)" },
  { key: "globe", labelAr: "مواقع وويب (Globe)" },
  { key: "sparkles", labelAr: "إبداع ولمسة خاصة (Sparkles)" },
  { key: "layers", labelAr: "تصميم متكامل (Layers)" },
  { key: "camera", labelAr: "تصوير ومحتوى (Camera)" },
  { key: "trending-up", labelAr: "نمو وانتشار (Growth)" },
] as const;

export type ServiceIconKey = (typeof SERVICE_ICON_OPTIONS)[number]["key"];

export const SERVICE_ICON_KEY_SET = new Set<string>(
  SERVICE_ICON_OPTIONS.map((item) => item.key)
);
