import { useLayoutEffect, useState } from "react";

export function useGridStack(containerRef, deps = []) {
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const check = () => {
      const prevCols = el.style.gridTemplateColumns;

      el.style.gridTemplateColumns = "repeat(2, min-content)";
      const tileMin = Math.ceil(Math.max(0, ...Array.from(el.children).map((c) => c.getBoundingClientRect().width)));
      el.style.setProperty("--blitz-tile-min-width", `${tileMin}px`);

      el.style.gridTemplateColumns = `repeat(2, minmax(${tileMin}px, 1fr))`;
      const needed = document.documentElement.scrollWidth;
      const available = document.documentElement.clientWidth;
      el.style.gridTemplateColumns = prevCols;
      setStacked(needed > available + 1);
    };

    check();
    const ro = new ResizeObserver(check);
    ro.observe(document.documentElement);
    document.fonts?.ready.then(check);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return stacked;
}
