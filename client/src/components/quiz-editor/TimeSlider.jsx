import { useRef, useState } from "react";

export default function TimeSlider({ value, onChange }) {
  const opts = [10, 20, 30, 60];
  const idx = Math.max(0, opts.indexOf(value));
  const pct = (i) => (i / (opts.length - 1)) * 100;
  const trackRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const [hot, setHot] = useState(-1);

  const TOUCH = 22;
  const INSIDE = 4;

  function pick(e, fresh) {
    const r = trackRef.current.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    setDrag(frac * 100);
    const handleX = frac * r.width;
    const dist = (i) => Math.abs(handleX - (pct(i) / 100) * r.width);

    for (let i = 0; i < opts.length; i++) {
      if (dist(i) <= TOUCH) { onChange(opts[i]); break; }
    }
    setHot((prev) => {
      for (let i = 0; i < opts.length; i++) {
        if (dist(i) <= INSIDE) return i;
      }
      if (!fresh && prev >= 0) return prev;
      return -1;
    });
  }
  function down(e) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pick(e, true);
  }
  function move(e) {
    if (drag !== null) pick(e, false);
  }
  function up() {
    if (drag !== null) onChange(opts[Math.round((drag / 100) * (opts.length - 1))]);
    setDrag(null);
  }

  const handlePct = drag !== null ? drag : pct(idx);
  const activeIdx = drag !== null ? hot : idx;

  return (
    <div className="blitz-tslider">
      <div className={`blitz-tslider__track${drag !== null ? " dragging" : ""}`} ref={trackRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="blitz-tslider__fill" style={{ width: `${handlePct}%` }} />
        {opts.map((o, i) => (
          <span key={o} className={`blitz-tslider__stop${pct(i) <= handlePct + 0.01 ? " passed" : ""}`} style={{ left: `${pct(i)}%` }} />
        ))}
        <div className={`blitz-tslider__handle${drag !== null ? " drag" : ""}`} style={{ left: `${handlePct}%` }} />
      </div>
      <div className="blitz-tslider__labels">
        {opts.map((o, i) => (
          <span key={o} className={`blitz-tslider__lab${i === activeIdx ? " on" : ""}`} style={{ left: `${pct(i)}%` }} onClick={() => onChange(o)}>{i === activeIdx ? `${o} сек` : o}</span>
        ))}
      </div>
    </div>
  );
}
