export const SUIT_COLORS = ["#2B5BFF", "#16B364", "#F59E0B", "#8B5CF6"];

export default function Suit({ i, size = 26, color }) {
  const src = `/icons/suit-${i % 4}${color === "#fff" ? "-w" : ""}.svg`;
  return <img className="blitz-ic-img" src={src} width={size} height={size} alt="" />;
}
