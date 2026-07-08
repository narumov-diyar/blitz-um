import Icon from "./Icon";

export default function Logo({ size = 52 }) {
  const icon = Math.round(size * 0.54);
  return (
    <div className="blitz-logo">
      <span className="blitz-logo__mark" style={{ width: size, height: size }}>
        <Icon name="logo-search" size={icon} color="#fff" />
      </span>
      <span className="blitz-logo__name">БлицУм</span>
    </div>
  );
}
