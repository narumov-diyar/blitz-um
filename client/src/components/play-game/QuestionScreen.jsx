import Icon from "../Icon";
import Suit, { SUIT_COLORS } from "../Suit";
import LineLimitedBlock from "../LineLimitedBlock";

export default function QuestionScreen({ question, quizTitle, selected, timeLeft, tilesRef, tilesStacked, onPick, onSubmitMultiple }) {
  const q = question.question;
  const pct = question.timeLimit ? Math.max(0, Math.min(100, (timeLeft / question.timeLimit) * 100)) : 0;

  return (
    <div className="blitz blitz-play">
      <div className="blitz-pbar"><div className="blitz-pbar__fill" style={{ width: `${pct}%` }} /></div>

      <div className="blitz-stage">
        <div className="blitz-play__top">
          <div className="blitz-play__left">
            <span className="blitz-play__num">
              <span className="blitz-play__num-label">Вопрос</span>
              <span className="blitz-play__num-value">{question.index + 1}/{question.total}</span>
            </span>
            {quizTitle && <span className="blitz-play__title" title={quizTitle}>{quizTitle}</span>}
          </div>
          <div className="blitz-play__right">
            {q.multiple && (
              <span className="blitz-multi" title="Несколько ответов">
                <Icon name="check" size={16} color="var(--clr-purple)" />
                <span className="blitz-multi__text">Несколько ответов</span>
              </span>
            )}
            <span className="blitz-tchip"><Icon name="clock" size={18} color="var(--clr-yellow)" />{timeLeft}</span>
          </div>
        </div>

        <LineLimitedBlock as="h1" className="blitz-play__q" lines={3}>{q.text}</LineLimitedBlock>
        {q.type === "IMAGE" && q.imageUrl && <img className="blitz-play__img" src={q.imageUrl} alt="" />}

        <div className="blitz-tiles" ref={tilesRef} style={tilesStacked ? { gridTemplateColumns: "minmax(min-content, 1fr)" } : undefined}>
          {q.options.map((o, i) => {
            const on = selected.includes(o.id);
            return (
              <button key={o.id} className={`blitz-tile${on ? " sel" : ""}`} style={{ background: SUIT_COLORS[i % 4], "--i": i }} onClick={() => onPick(o.id)}>
                <Suit i={i} color="#fff" size={36} />
                <LineLimitedBlock as="span" className="blitz-tile__text" lines={2}>{o.text}</LineLimitedBlock>
              </button>
            );
          })}
        </div>

        {q.multiple && (
          <div className="blitz-play__foot">
            <button className="blitz-submit" onClick={onSubmitMultiple} disabled={!selected.length}>
              <Icon name="check" size={20} />Ответить{selected.length ? ` · выбрано ${selected.length}` : ""}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
