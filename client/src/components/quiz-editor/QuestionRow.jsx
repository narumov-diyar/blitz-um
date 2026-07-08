import { useRef } from "react";
import Icon from "../Icon";
import { useLineLimitMinWidth } from "../../useLineLimit";
import { plural } from "../../utils";

export default function QuestionRow({ question, n, removing, first, last, onEdit, onRemove, onUp, onDown }) {
  const rowRef = useRef(null);
  const metaTargetRef = useRef(null);
  const metaTextRef = useRef(null);
  const correct = question.options.filter((o) => o.isCorrect).length;
  const metaKind = question.type === "IMAGE" ? "Изображение" : "Текст";
  const metaOptions = `${question.options.length} ${plural(question.options.length, "вариант", "варианта", "вариантов")}`;
  const metaCorrect = `${correct} ${plural(correct, "правильный", "правильных", "правильных")}`;
  const meta = `${metaKind} · ${metaOptions} · ${metaCorrect}`;

  useLineLimitMinWidth(metaTextRef, meta, { lines: 2, targetRef: [metaTargetRef, rowRef] });

  return (
    <div ref={rowRef} className={`blitz-qrow${removing ? " removing" : ""}`} data-fkey={question._key} style={{ "--i": n - 1 }}>
      <div className="blitz-reorder">
        <button className="blitz-rbtn" onClick={onUp} disabled={first} title="Выше"><Icon name="up" size={15} /></button>
        <button className="blitz-rbtn" onClick={onDown} disabled={last} title="Ниже"><Icon name="down" size={15} /></button>
      </div>
      <div className="blitz-qbadge">{n}</div>
      <div ref={metaTargetRef} className="blitz-qrow__main blitz-lines">
        <div className="blitz-ell" style={{ fontWeight: 600, fontSize: 15 }}>{question.text || "Без текста"}</div>
        <div ref={metaTextRef} className="blitz-qrow__meta">{meta}</div>
      </div>
      <button className="blitz-editbtn blitz-collapse" onClick={onEdit}><Icon name="edit" size={14} /><span className="blitz-txt">Изменить</span></button>
      <button className="blitz-iconbtn blitz-iconbtn--danger" onClick={onRemove} title="Удалить"><Icon name="trash" size={15} color="#EF4444" /></button>
    </div>
  );
}
