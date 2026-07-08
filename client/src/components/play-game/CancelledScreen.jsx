import Icon from "../Icon";
import LineLimitedBlock, { LineLimitedText } from "../LineLimitedBlock";

export default function CancelledScreen({ onHome }) {
  return (
    <div className="blitz-center blitz-result blitz-result--miss">
      <div className="blitz-bigicon"><Icon name="close" size={54} color="#5b6172" /></div>
      <LineLimitedText as="h1" className="blitz-result__title" lines={1} style={{ fontSize: 44 }}>Игра отменена</LineLimitedText>
      <LineLimitedBlock as="p" className="blitz-result__wait" lines={2}>Организатор завершил её до начала</LineLimitedBlock>
      <button className="blitz-btn" style={{ marginTop: 6 }} onClick={onHome}><Icon name="home" size={16} />В кабинет</button>
    </div>
  );
}
