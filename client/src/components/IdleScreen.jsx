import Icon from "./Icon";
import LineLimitedBlock, { LineLimitedText } from "./LineLimitedBlock";

export default function IdleScreen({ onReclaim, dark }) {
  return (
    <div className={`blitz-center blitz-service${dark ? " blitz-host" : " blitz"}`}>
      <div className={`blitz-idlecard${dark ? " blitz-idlecard--dark" : ""}`}>
        <div className="blitz-bigicon" style={{ width: 78, height: 78, borderRadius: 18, background: "var(--clr-yellow)", boxShadow: "3px 3px 0 var(--clr-dark)", borderColor: "var(--clr-dark)", transform: "rotate(-3deg)", margin: "0 auto" }}>
          <Icon name="tabs" size={40} color="var(--clr-dark)" />
        </div>
        <LineLimitedText as="h1" className="blitz-stage-title" lines={1} style={{ fontSize: 24, marginTop: 16, color: dark ? "#fff" : "var(--clr-dark)" }}>Открыто в другой вкладке</LineLimitedText>
        <LineLimitedBlock as="p" className="blitz-idlecard__text" lines={2} style={{ color: dark ? "#cfe8d8" : "var(--clr-muted)" }}>
          Экран запущен в другом окне. Нажмите кнопку ниже — другая вкладка станет неактивной.
        </LineLimitedBlock>
        <button className="blitz-btn blitz-btn--green" onClick={onReclaim}><Icon name="check" size={16} />Продолжить здесь</button>
      </div>
    </div>
  );
}
