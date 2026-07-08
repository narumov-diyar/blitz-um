import Icon from "../Icon";
import LineLimitedBlock from "../LineLimitedBlock";
import { plural } from "../../utils";

export default function LockedScreen({ question, selected, answeredInfo }) {
  const chosen = question.question.options.filter((o) => selected.includes(o.id)).map((o) => o.text).join(", ");
  return (
    <div className="blitz blitz-center blitz-service">
      <div className="blitz-bigicon" style={{ background: "var(--clr-green)" }}>
        <Icon name="check" size={60} color="#fff" />
      </div>
      <h1 className="blitz-stage-title" style={{ fontSize: 40 }}>Ответ принят</h1>
      {chosen && <LineLimitedBlock as="p" className="blitz-stage-text blitz-choice-text" lines={3}>Ваш выбор: {chosen}</LineLimitedBlock>}
      {answeredInfo && (
        <span className="blitz-answered"><Icon name="people" size={20} />{answeredInfo.answered} из {answeredInfo.total} {plural(answeredInfo.answered, "ответил", "ответили", "ответили")}</span>
      )}
      <p className="blitz-hand-sub">Ждём остальных…</p>
    </div>
  );
}
