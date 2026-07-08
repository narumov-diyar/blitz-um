import Logo from "./Logo";

export default function AppHeader({ children }) {
  return (
    <div className="blitz-header">
      <div className="blitz-header__inner">
        <Logo size={40} />
        <div className="blitz-header__right">{children}</div>
      </div>
    </div>
  );
}
