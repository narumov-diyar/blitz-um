export default function Spinner({ color }) {
  return (
    <svg className="blitz-spin" width="80" height="80" viewBox="0 0 84 84">
      <circle cx="42" cy="42" r="34" fill="none" stroke="#e0d8c6" strokeWidth="9" />
      <circle cx="42" cy="42" r="34" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray="60 200" />
    </svg>
  );
}
