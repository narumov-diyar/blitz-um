import Icon from "../Icon";
import { plural } from "../../utils";
import Spinner from "./Spinner";

const CAT_ICON = { "География": "cat_geo", "История": "cat_hist", "Наука": "cat_sci", "Кино": "cat_kino", "Спорт": "cat_sport", "Музыка": "cat_music" };
const catIcon = (c) => CAT_ICON[c] || "cat_gen";

export default function WaitingScreen({ info, playerCount, waitTitleRef, waitQuizRef, onLeave }) {
  const rulesText = (info.rules || "").trim();

  return (
    <div className="blitz blitz-center blitz-wait-screen">
      <div className="blitz-wait">
        <Spinner color="var(--clr-green)" />
        <h1 className="blitz-stage-title blitz-stage-title--nowrap">Ждём начала…</h1>
        {info.title && (
          <div ref={waitQuizRef} className="blitz-waitquiz blitz-lines">
            <span ref={waitTitleRef} className="blitz-waitquiz__title">{info.title}</span>
            {info.category && <span className="blitz-chip blitz-chip--cat"><Icon name={catIcon(info.category)} size={15} color="var(--clr-blue)" />{info.category}</span>}
          </div>
        )}
        {rulesText && (
          <div className="blitz-rules">
            <div className="blitz-rules__t">Правила</div>
            <div className="blitz-rules__b">{rulesText}</div>
          </div>
        )}
        <div className="blitz-count"><Icon name="people" size={20} />{playerCount} {plural(playerCount, "игрок", "игрока", "игроков")} в комнате</div>
        <button className="blitz-btn blitz-btn--exit" style={{ marginTop: 6 }} onClick={onLeave}><Icon name="logout" size={16} />Выйти из игры</button>
      </div>
    </div>
  );
}
