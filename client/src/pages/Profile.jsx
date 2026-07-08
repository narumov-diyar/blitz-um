import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { api } from "../api";
import AppHeader from "../components/AppHeader";
import Icon from "../components/Icon";
import ActiveGameBanner from "../components/ActiveGameBanner";
import LineLimitedBlock, { LineLimitedText } from "../components/LineLimitedBlock";
import { initial, avatarColor, RANK_COLORS } from "../theme";
import { formatDate, plural } from "../utils";
import { catMeta } from "../categories";

export default function Profile() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [plays, setPlays] = useState([]);
  const [code, setCode] = useState("");
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinError, setJoinError] = useState("");

  useEffect(() => {
    api("/me/history", { token }).then(setHistory);
    api("/me/active-plays", { token }).then(setPlays);
  }, []);

  function openJoin() {
    setCode("");
    setJoinError("");
    setJoinOpen(true);
  }

  async function submitCode() {
    const trimmed = code.trim();
    if (!trimmed) return;
    setJoinError("");
    try {
      const { joinable, reason } = await api(`/games/${trimmed}/joinable`, { token });
      if (joinable) return navigate(`/play/${trimmed}`);
      setJoinError(reason === "started" ? "Игра уже началась" : "Комнаты с таким кодом нет");
    } catch {
      setJoinError("Комнаты с таким кодом нет");
    }
  }

  const games = history.length;
  const wins = history.filter((h) => h.rank === 1).length;
  const totalPts = history.reduce((sum, h) => sum + h.score, 0);

  return (
    <div className="blitz">
      <AppHeader>
        <button className="blitz-btn blitz-btn--sm blitz-collapse" onClick={logout}><Icon name="logout" size={15} /><span className="blitz-txt">Выйти</span></button>
      </AppHeader>

      <div className="blitz-wrap">
        <div className="blitz-cab-top">
          <div className="blitz-profile">
            <div className="blitz-avatar" style={{ width: 80, height: 80, fontSize: 38, background: avatarColor(user.name) }}>{initial(user.name)}</div>
            <div className="blitz-profile__body">
              <div className="blitz-name">{user.name}</div>
              <div className="blitz-chips">
                <span className="blitz-chip" style={{ background: "#FBF7EF" }}><b>{games}</b> {plural(games, "игра", "игры", "игр")}</span>
                <span className="blitz-chip" style={{ background: "#FFF6DE" }}><b>{wins}</b> {plural(wins, "победа", "победы", "побед")}</span>
                <span className="blitz-chip" style={{ background: "#E9F8EF" }}><b>{totalPts}</b> {plural(totalPts, "очко", "очка", "очков")}</span>
              </div>
            </div>
          </div>

          <div className="blitz-promo blitz-promo--green">
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 21, lineHeight: 1.15 }}>Готовы играть?</div>
            <div style={{ fontSize: 13, opacity: 0.9, margin: "4px 0 14px" }}>Введите код от ведущего</div>
            <div className="blitz-promo__btn" onClick={openJoin}>Войти в игру по коду<Icon name="arrow" size={18} /></div>
          </div>
        </div>

        {plays.map((g) => (
          <ActiveGameBanner key={g.code} game={g} style={{ marginTop: 18 }} onClick={() => navigate(`/play/${g.code}`)} />
        ))}

        <div style={{ margin: "30px 0 16px" }}><span className="blitz-mark">История участия</span></div>
        {history.length === 0 ? (
          <LineLimitedBlock className="blitz-empty" lines={3}>Вы ещё не участвовали в играх. Нажмите «Войти в игру по коду», чтобы сыграть.</LineLimitedBlock>
        ) : (
          <div className="blitz-hist">
            {history.map((h, i) => {
              const c = catMeta(h.category);
              return (
                <div key={i} className="blitz-hist__row" style={{ "--i": i }} onClick={() => navigate(`/results/${h.gameId}`)}>
                  <div className="blitz-hist__badge" style={{ background: RANK_COLORS[h.rank - 1] || "#fff", color: h.rank <= 3 ? "#1F2430" : "#6B7080" }}>{h.rank}</div>
                  <div className="blitz-catbox" style={{ background: c.tint }}><Icon name={c.icon} size={22} color={c.color} /></div>
                  <div className="blitz-hist__main">
                    <div className="blitz-hist__name">{h.quizTitle}</div>
                    <div className="blitz-hist__date">{formatDate(h.date)} · {h.totalPlayers} {plural(h.totalPlayers, "игрок", "игрока", "игроков")}</div>
                  </div>
                  <div className="blitz-hist__score">{h.score}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {joinOpen && createPortal(
        <div className="blitz-overlay" onClick={() => setJoinOpen(false)}>
          <div className="blitz-modal" onClick={(e) => e.stopPropagation()}>
            <div className="blitz-modal__close" onClick={() => setJoinOpen(false)}>
              <Icon name="close" size={16} />
            </div>
            <LineLimitedText as="div" className="blitz-modal__title" lines={1}>Войти в игру</LineLimitedText>
            <LineLimitedText as="div" className="blitz-modal__body" lines={2}>Введите 6-значный код комнаты от ведущего</LineLimitedText>

            <div className="blitz-label">Код комнаты</div>
            <label className={`blitz-code${joinError ? " err" : ""}`} style={{ marginBottom: 12 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className={`blitz-code__cell${i === code.length && code.length < 6 ? " active" : ""}`}>{code[i] || ""}</span>
              ))}
              <input
                className="blitz-code__input"
                value={code}
                onChange={(e) => { setCode(e.target.value.toUpperCase().slice(0, 6)); setJoinError(""); }}
                onKeyDown={(e) => e.key === "Enter" && submitCode()}
                maxLength={6}
                autoFocus
              />
            </label>

            {joinError && (
              <div className="blitz-error" style={{ marginBottom: 16 }}>
                <Icon name="alert" size={16} color="#EF4444" />
                <LineLimitedText className="blitz-error__text" lines={1}>{joinError}</LineLimitedText>
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button className="blitz-btn blitz-btn--primary" style={{ flex: 1 }} onClick={submitCode}><Icon name="login" size={16} />Войти</button>
              <button className="blitz-btn" onClick={() => setJoinOpen(false)}>Отмена</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
