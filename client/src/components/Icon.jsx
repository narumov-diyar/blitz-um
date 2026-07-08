export default function Icon({ name, size = 22, color = "currentColor" }) {
  const url = `url(/icons/${name}.svg)`;
  return (
    <span
      className="blitz-ic"
      style={{ width: size, height: size, backgroundColor: color, maskImage: url, WebkitMaskImage: url }}
    />
  );
}
