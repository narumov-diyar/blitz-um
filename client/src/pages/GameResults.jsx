import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { api } from "../api";
import Icon from "../components/Icon";
import { LineLimitedText } from "../components/LineLimitedBlock";
import { initial, avatarColor, RANK_COLORS } from "../theme";
import { formatDate, plural } from "../utils";

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export default function GameResults() {
  const { gameId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/games/${gameId}/results`, { token }).then(setData).catch((e) => setError(e.message));
  }, [gameId]);

  if (error) {
    return (
      <div className="blitz blitz-center blitz-service">
        <div className="blitz-bigicon" style={{ background: "#feecec", transform: "rotate(-3deg)" }}>
          <Icon name="lock" size={50} color="var(--clr-red)" />
        </div>
        <LineLimitedText as="h1" className="blitz-stage-title blitz-stage-error" lines={3}>{error}</LineLimitedText>
        <button className="blitz-btn" onClick={() => navigate(-1)}><Icon name="back" size={16} />Назад</button>
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="blitz">
      <div className="blitz-wrap" style={{ maxWidth: 720 }}>
        <div className="blitz-res">
          <div className="blitz-res__head">
            <button className="blitz-iconbtn" onClick={() => navigate(-1)}><Icon name="back" size={18} /></button>
            <div>
              <div className="blitz-res__title">{data.quizTitle}</div>
              <div className="blitz-res__meta">{formatDate(data.date)} · {data.players.length} {plural(data.players.length, "игрок", "игрока", "игроков")}</div>
            </div>
          </div>

          <div className="blitz-res__body">
            {data.players.map((p, i) => (
              <div key={i} className={`blitz-res-row${p.me ? " me" : ""}`} style={{ "--i": i }}>
                <div className={`blitz-res-rank${i < 3 ? "" : " plain"}`} style={i < 3 ? { background: RANK_COLORS[i] } : undefined}>{i + 1}</div>
                <div className="blitz-fin-av" style={{ width: 38, height: 38, fontSize: 16, background: avatarColor(p.nickname) }}>{initial(p.nickname)}</div>
                <div className="blitz-res-name">
                  <span className="blitz-res-name__dock">
                  <span className="blitz-res-name__text">{p.nickname}</span>
                  {p.me && <span className="blitz-res-you">· вы</span>}
                  </span>
                </div>
                <div className="blitz-res-score" style={{ color: p.me ? "var(--clr-blue)" : i < 3 ? "var(--clr-green)" : "var(--clr-muted)" }}>{fmt(p.score)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
