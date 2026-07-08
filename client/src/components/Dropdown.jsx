import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function Dropdown({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div className={`dropdown${open ? " open" : ""}`} ref={ref}>
      <button type="button" className="dropdown-trigger" onClick={() => setOpen((o) => !o)}>
        <span className="dropdown-label">
          {selected?.icon && <Icon name={selected.icon} size={18} color={selected.color} />}
          {selected?.label}
        </span>
        <span className="dropdown-arrow">
          <Icon name="chevron" size={15} />
        </span>
      </button>
      {open && (
        <div className="dropdown-menu">
          <div className="dropdown-scroll">
            {options.map((o) => (
              <div
                key={String(o.value)}
                className={`dropdown-item${o.value === value ? " active" : ""}`}
                onClick={() => { onChange(o.value); setOpen(false); }}
              >
                {o.icon && <Icon name={o.icon} size={18} color={o.color} />}
                {o.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
