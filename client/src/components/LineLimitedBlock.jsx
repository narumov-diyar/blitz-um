import { useRef } from "react";
import { useLineLimitMinWidth } from "../useLineLimit";

export default function LineLimitedBlock({ as: Tag = "div", children, className = "", lines = 2, ...props }) {
  const targetRef = useRef(null);
  const textRef = useRef(null);
  const textValue = typeof children === "string" ? children : "";

  useLineLimitMinWidth(textRef, textValue, { lines, targetRef });

  return (
    <Tag ref={targetRef} className={`${className} blitz-lines`.trim()} {...props}>
      <span ref={textRef} className="blitz-lines__text">{children}</span>
    </Tag>
  );
}

export function LineLimitedText({ as: Tag = "span", children, className = "", lines = 2, ...props }) {
  const textRef = useRef(null);
  const textValue = typeof children === "string" ? children : "";

  useLineLimitMinWidth(textRef, textValue, { lines });

  return (
    <Tag ref={textRef} className={`${className} blitz-lines`.trim()} {...props}>
      {children}
    </Tag>
  );
}
