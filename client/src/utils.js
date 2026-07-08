export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }) : "";

export function plural(n, one, few, many) {
  const d10 = n % 10;
  const d100 = n % 100;
  if (d10 === 1 && d100 !== 11) return one;
  if (d10 >= 2 && d10 <= 4 && (d100 < 10 || d100 >= 20)) return few;
  return many;
}

export function getClientId() {
  let id = localStorage.getItem("qz_clientId");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("qz_clientId", id);
  }
  return id;
}
