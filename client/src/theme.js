export const AVATAR_COLORS = [
  "#2B5BFF", "#16B364", "#F59E0B", "#8B5CF6",
  "#EF4444", "#0EA5E9", "#EC4899", "#14B8A6",
];

export const RANK_COLORS = ["#FFD84D", "#D7DBE3", "#E2A66B"];

export const initial = (name) => (name?.trim()?.[0] || "?").toUpperCase();

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  return hash;
}
export const avatarColor = (name) => AVATAR_COLORS[Math.abs(hashString((name || "").trim().toLowerCase())) % AVATAR_COLORS.length];

export function timerGeometry(timer, max) {
  const circ = 2 * Math.PI * 68;
  const frac = max ? Math.max(0, Math.min(1, timer / max)) : 0;
  return { circ, offset: circ * (1 - frac) };
}
