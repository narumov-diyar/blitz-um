import Icon from "../Icon";
import LineLimitedBlock, { LineLimitedText } from "../LineLimitedBlock";

export default function ErrorScreen({ error, onHome }) {
  return (
    <div className="blitz blitz-center blitz-service">
      <div className="blitz-bigicon" style={{ background: "#feecec", transform: "rotate(-3deg)" }}>
        <Icon name="lock" size={50} color="var(--clr-red)" />
      </div>
      <LineLimitedText as="h1" className="blitz-stage-title blitz-stage-error" lines={3}>{error}</LineLimitedText>
      <LineLimitedBlock as="p" className="blitz-stage-text blitz-stage-note" lines={2}>Проверьте код комнаты или попросите ведущего запустить игру заново.</LineLimitedBlock>
      <button className="blitz-btn blitz-btn--primary" onClick={onHome}><Icon name="home" size={17} />В кабинет</button>
    </div>
  );
}
