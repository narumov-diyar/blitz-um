export const CATEGORIES = {
  "География": { icon: "cat_geo", tint: "#DCEAFE", color: "#2B5BFF" },
  "История": { icon: "cat_hist", tint: "#FBEFD6", color: "#C0820E" },
  "Наука": { icon: "cat_sci", tint: "#E9F8EF", color: "#16B364" },
  "Кино": { icon: "cat_kino", tint: "#E7DEFB", color: "#8B5CF6" },
  "Спорт": { icon: "cat_sport", tint: "#FEECEC", color: "#EF4444" },
  "Музыка": { icon: "cat_music", tint: "#FFF1DC", color: "#F59E0B" },
};

export const catMeta = (c) => CATEGORIES[c] || { icon: "cat_gen", tint: "#EDEAF6", color: "#1F2430" };
