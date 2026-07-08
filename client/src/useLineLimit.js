import { useLayoutEffect } from "react";

export const lineClampStyle = (lines) => ({ "--blitz-lines": lines });

export function useLineLimitMinWidth(textRef, value, { enabled = true, lines = 2, targetRef } = {}) {
  useLayoutEffect(() => {
    if (!enabled || !value) return undefined;

    const textEl = textRef.current;
    const targetEls = (Array.isArray(targetRef) ? targetRef : [targetRef]).map((r) => r?.current).filter(Boolean);
    const targetEl = targetEls[0] || textEl;
    if (!textEl || !targetEl) return undefined;
    const applyEls = targetEls.length ? targetEls : [targetEl];

    const setTextMetrics = (el, sourceStyle) => {
      el.style.fontFamily = sourceStyle.fontFamily;
      el.style.fontSize = sourceStyle.fontSize;
      el.style.fontStyle = sourceStyle.fontStyle;
      el.style.fontWeight = sourceStyle.fontWeight;
      el.style.fontStretch = sourceStyle.fontStretch;
      el.style.lineHeight = sourceStyle.lineHeight;
      el.style.letterSpacing = sourceStyle.letterSpacing;
      el.style.wordSpacing = sourceStyle.wordSpacing;
      el.style.textTransform = sourceStyle.textTransform;
      el.style.overflowWrap = sourceStyle.overflowWrap;
      el.style.wordBreak = sourceStyle.wordBreak;
      el.style.hyphens = sourceStyle.hyphens;
    };

    const countLines = (el, availableWidth) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const tops = [];
      let overflows = false;

      Array.from(range.getClientRects()).forEach((rect) => {
        if (rect.width <= 0 || rect.height <= 0) return;
        if (rect.width > availableWidth + 1) overflows = true;
        if (!tops.some((top) => Math.abs(top - rect.top) < 2)) {
          tops.push(rect.top);
        }
      });

      return { lines: tops.length, overflows };
    };

    const setMinWidth = () => {
      const textStyle = getComputedStyle(textEl);
      const targetStyle = getComputedStyle(targetEl);
      const horizontalChrome =
        (parseFloat(targetStyle.paddingLeft) || 0) +
        (parseFloat(targetStyle.paddingRight) || 0) +
        (parseFloat(targetStyle.borderLeftWidth) || 0) +
        (parseFloat(targetStyle.borderRightWidth) || 0);

      const meter = document.createElement("span");
      meter.textContent = textEl.textContent || String(value);
      meter.style.position = "absolute";
      meter.style.left = "-10000px";
      meter.style.top = "0";
      meter.style.visibility = "hidden";
      meter.style.zIndex = "-1";
      meter.style.display = "block";
      meter.style.boxSizing = "content-box";
      meter.style.padding = "0";
      meter.style.border = "0";
      meter.style.margin = "0";
      setTextMetrics(meter, textStyle);
      meter.style.whiteSpace = "nowrap";

      document.body.appendChild(meter);
      const fullWidth = Math.ceil(meter.getBoundingClientRect().width + horizontalChrome);
      if (!fullWidth) {
        meter.remove();
        applyEls.forEach((el) => el.style.removeProperty("--blitz-lines-min-width"));
        return;
      }

      const fits = (width) => {
        const availableWidth = Math.max(0, width - horizontalChrome);
        meter.style.whiteSpace = "normal";
        meter.style.width = `${availableWidth}px`;
        const lineInfo = countLines(meter, availableWidth);
        return lineInfo.lines > 0 && lineInfo.lines <= lines && !lineInfo.overflows;
      };

      let low = 0;
      let high = fullWidth;

      for (let i = 0; i < 14; i += 1) {
        const mid = (low + high) / 2;
        if (fits(mid)) high = mid;
        else low = mid;
      }

      let minWidth = Math.ceil(high + 2);
      while (minWidth < fullWidth && !fits(minWidth)) {
        minWidth += 2;
      }

      meter.remove();
      applyEls.forEach((el) => el.style.setProperty("--blitz-lines-min-width", `${minWidth}px`));
    };

    setMinWidth();
    document.fonts?.ready.then(setMinWidth);

    return () => applyEls.forEach((el) => el.style.removeProperty("--blitz-lines-min-width"));
  }, [enabled, lines, targetRef, textRef, value]);
}
