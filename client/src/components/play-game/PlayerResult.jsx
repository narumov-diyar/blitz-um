import Icon from "../Icon";
import Suit from "../Suit";
import LineLimitedBlock from "../LineLimitedBlock";
import { plural } from "../../utils";

export default function PlayerResult({ correct, gained, isLast, correctOptions }) {
  const isCorrect = correct === true;
  const noAnswer = correct === null;
  const mod = isCorrect ? "blitz-result--ok" : noAnswer ? "blitz-result--miss" : "blitz-result--bad";
  const title = isCorrect ? "Правильно!" : noAnswer ? "Время вышло" : "Неправильно";
  const face = isCorrect ? <Icon name="face-happy" size={64} color="var(--clr-green)" /> : noAnswer ? <Icon name="clock" size={60} color="#5b6172" /> : <Icon name="face-sad" size={60} color="var(--clr-red)" />;
  const wait = isLast ? "Скоро итоги…" : "Ждём следующий вопрос…";
  const label = correctOptions.length > 1 ? "Правильные ответы:" : "Правильный ответ:";

  return (
    <div className={`blitz-center blitz-result ${mod}`}>
      <div className="blitz-bigicon">{face}</div>
      <h1 className="blitz-result__title">{title}</h1>
      {isCorrect && <span className="blitz-points">+{gained} {plural(gained, "очко", "очка", "очков")}</span>}
      {!isCorrect && correctOptions.length > 0 && (
        <span className="blitz-reveal">
          <span className="blitz-reveal__label">{label}</span>
          {correctOptions.map(({ idx, text }) => (
            <span className="blitz-reveal__item" key={idx}>
              <Suit i={idx} size={20} />
              <LineLimitedBlock as="span" className="blitz-reveal__text" lines={2}>{text}</LineLimitedBlock>
            </span>
          ))}
        </span>
      )}
      <p className="blitz-result__wait">{wait}</p>
    </div>
  );
}
