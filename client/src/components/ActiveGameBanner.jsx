import Icon from "./Icon";
import { plural } from "../utils";

export default function ActiveGameBanner({ game, onClick, style }) {
  const players = typeof game.players === "number" ? game.players : null;

  return (
    <div className="blitz-banner" style={style}>
      <div className="blitz-banner__main">
        <span className="blitz-banner__dot" />
        <div className="blitz-banner__text">
          <div className="blitz-banner__title">Идёт игра: {game.quizTitle}</div>
          <div className="blitz-banner__meta">
            код <b className="blitz-banner__code">{game.code}</b>
            {players !== null && <> · {players} {plural(players, "игрок", "игрока", "игроков")}</>}
          </div>
        </div>
      </div>

      <button className="blitz-banner__btn blitz-collapse" onClick={onClick}>
        <Icon name="back" size={15} />
        <span className="blitz-txt">Вернуться к игре</span>
      </button>
    </div>
  );
}
