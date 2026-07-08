import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { api } from "../api";
import AppHeader from "../components/AppHeader";
import Icon from "../components/Icon";
import ActiveGameBanner from "../components/ActiveGameBanner";
import LineLimitedBlock from "../components/LineLimitedBlock";
import { initial, avatarColor } from "../theme";
import { formatDate, plural } from "../utils";
import { useModal } from "../modal";
import { catMeta } from "../categories";

const TILT = [-0.6, 0.5, -0.4];

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const { showAlert, showConfirm } = useModal();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [hosted, setHosted] = useState([]);
  const [active, setActive] = useState([]);

  async function load() {
    setQuizzes(await api("/quizzes", { token }));
    setHosted(await api("/me/hosted", { token }));
    setActive(await api("/me/active-games", { token }));
  }

  useEffect(() => {
    load();
  }, []);

  function createQuiz() {
    navigate("/quizzes/new");
  }

  async function launch(id) {
    try {
      const { code } = await api(`/quizzes/${id}/launch`, { method: "POST", token });
      navigate(`/host/${code}`);
    } catch (err) {
      showAlert(err.message);
    }
  }

  async function remove(id) {
    if (!(await showConfirm("Удалить квиз?"))) return;
    try {
      await api(`/quizzes/${id}`, { method: "DELETE", token });
      load();
    } catch (err) {
      showAlert(err.message);
    }
  }

  async function duplicate(id) {
    try {
      await api(`/quizzes/${id}/duplicate`, { method: "POST", token });
      load();
    } catch (err) {
      showAlert(err.message);
    }
  }

  const players = hosted.reduce((sum, h) => sum + h.playersCount, 0);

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
                <span className="blitz-chip" style={{ background: "#FBF7EF" }}><b>{quizzes.length}</b> {plural(quizzes.length, "квиз", "квиза", "квизов")}</span>
                <span className="blitz-chip" style={{ background: "#FFF6DE" }}><b>{hosted.length}</b> {plural(hosted.length, "игра", "игры", "игр")}</span>
                <span className="blitz-chip" style={{ background: "#E9F8EF" }}><b>{players}</b> {plural(players, "игрок", "игрока", "игроков")}</span>
              </div>
            </div>
          </div>

          <div className="blitz-promo blitz-promo--blue">
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 21, lineHeight: 1.15 }}>Новый квиз?</div>
            <div style={{ fontSize: 13, opacity: 0.9, margin: "4px 0 14px" }}>Соберите вопросы за пару минут</div>
            <div className="blitz-promo__btn" onClick={createQuiz}>
              <Icon name="plus" size={19} />Создать квиз
            </div>
          </div>
        </div>

        {active.map((g) => (
          <ActiveGameBanner key={g.code} game={g} style={{ marginTop: 22 }} onClick={() => navigate(`/host/${g.code}`)} />
        ))}

        <div style={{ margin: "30px 0 16px" }}><span className="blitz-mark">Мои квизы</span></div>
        {quizzes.length === 0 ? (
          <LineLimitedBlock className="blitz-empty" lines={3}>Пока нет квизов. Создайте первый кнопкой «Создать квиз».</LineLimitedBlock>
        ) : (
          <div className="blitz-qgrid">
            {quizzes.map((q, i) => (
              <QuizCard key={q.id} q={q} i={i} onLaunch={launch} onEdit={() => navigate(`/quizzes/${q.id}`)} onDuplicate={duplicate} onRemove={remove} />
            ))}
          </div>
        )}

        <div style={{ margin: "30px 0 14px" }}><span className="blitz-mark">История проведённых</span></div>
        {hosted.length === 0 ? (
          <LineLimitedBlock className="blitz-empty" lines={3}>Вы ещё не проводили игр.</LineLimitedBlock>
        ) : (
          <div className="blitz-hist">
            {hosted.map((h, i) => {
              const c = catMeta(h.category);
              return (
                <div key={i} className="blitz-hrow" style={{ "--i": i }} onClick={() => navigate(`/results/${h.id}`)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0, flex: 1 }}>
                    <div className="blitz-catbox" style={{ background: c.tint }}><Icon name={c.icon} size={22} color={c.color} /></div>
                    <div style={{ minWidth: 0 }}>
                      <div className="blitz-line-clamp" style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 15 }}>{h.quizTitle}</div>
                      <div style={{ color: "var(--clr-muted)", fontSize: 13, whiteSpace: "nowrap" }}>{formatDate(h.date)} · {h.playersCount} {plural(h.playersCount, "игрок", "игрока", "игроков")}</div>
                    </div>
                  </div>
                  <div className="blitz-winner"><Icon name="trophy" size={20} /><span className="blitz-winner__name">{h.winner}</span></div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function QuizCard({ q, i, onLaunch, onEdit, onDuplicate, onRemove }) {
  const cat = catMeta(q.category);

  return (
    <div className="blitz-qcard" style={{ transform: `rotate(${TILT[i % 3]}deg)`, "--i": i }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <div className="blitz-qcard__icon" style={{ background: cat.tint }}><Icon name={cat.icon} size={26} color={cat.color} /></div>
        <div className="blitz-qcard__title">{q.title}</div>
      </div>
      <div className="blitz-qcard__meta">{q._count.questions} {plural(q._count.questions, "вопрос", "вопроса", "вопросов")} · {q._count.games} {plural(q._count.games, "запуск", "запуска", "запусков")}</div>
      <div className="blitz-qcard__actions">
        <button className="blitz-run blitz-collapse" onClick={() => onLaunch(q.id)} disabled={q._count.questions === 0}><Icon name="play" size={13} /><span className="blitz-txt">Запустить</span></button>
        <button className="blitz-iconbtn" onClick={onEdit} title="Изменить"><Icon name="edit" size={16} /></button>
        <button className="blitz-iconbtn" onClick={() => onDuplicate(q.id)} title="Дублировать"><Icon name="copy" size={16} /></button>
        <button className="blitz-iconbtn blitz-iconbtn--danger" onClick={() => onRemove(q.id)} title="Удалить"><Icon name="trash" size={16} color="#EF4444" /></button>
      </div>
    </div>
  );
}
