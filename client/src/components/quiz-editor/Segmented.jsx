export default function Segmented({ value, onChange, options, cls = "blitz-seg2" }) {
  return (
    <div className={cls}>
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          className={`${cls}__opt${value === opt.value ? " on" : ""}`}
          style={opt.fill ? { "--fill": opt.fill } : undefined}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
