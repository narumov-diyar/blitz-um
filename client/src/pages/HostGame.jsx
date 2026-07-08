import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { socket } from "../socket";
import { useAuth } from "../auth";
import { avatarColor, initial, timerGeometry } from "../theme";
import { SUIT_COLORS } from "../components/Suit";
import Suit from "../components/Suit";
import Icon from "../components/Icon";
import { useCountdown } from "../useCountdown";
import { useGridStack } from "../useGridStack";
import { plural } from "../utils";
import FinalBoard from "../components/FinalBoard";
import IdleScreen from "../components/IdleScreen";
import LineLimitedBlock from "../components/LineLimitedBlock";

export default function HostGame() {
  const { code } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [phase, setPhase] = useState("lobby");
  const [players, setPlayers] = useState([]);
  const [title, setTitle] = useState("");
  const [question, setQuestion] = useState(null);
  const [answered, setAnswered] = useState({ answered: 0, total: 0 });
  const [results, setResults] = useState(null);
  const [counts, setCounts] = useState({});
  const [board, setBoard] = useState([]);
  const [replaced, setReplaced] = useState(false);
  const { timeLeft, start, stop } = useCountdown();
  const playersRef = useRef([]);
  const tilesRef = useRef(null);
  const tilesStacked = useGridStack(tilesRef, [question?.index]);

  useEffect(() => {
    socket.connect();
    socket.emit("host:join", { code, token });

    socket.on("lobby:update", (list) => {
      playersRef.current = list;
      setPlayers(list);
    });
    socket.on("game:question", (q) => {
      setQuestion(q);
      setTitle(q.quizTitle || "");
      setResults(null);
      setCounts({});
      setAnswered({ answered: 0, total: playersRef.current.length });
      setPhase("question");
      start(q.timeLimit);
    });
    socket.on("game:answered", setAnswered);
    socket.on("question:results", (r) => {
      stop();
      setResults(r);
      setCounts(r.counts || {});
      setBoard(r.leaderboard);
      setPhase("results");
    });
    socket.on("game:over", (r) => {
      setBoard(r.leaderboard);
      setPhase("over");
    });
    socket.on("state:sync", applySync);
    socket.on("session:replaced", () => setReplaced(true));
    socket.on("error_msg", (msg) => navigate(msg === "Игра не найдена" ? "/dashboard" : `/play/${code}`));

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, []);

  function reclaim() {
    socket.emit("host:join", { code, token });
    setReplaced(false);
  }

  function cancel() {
    socket.emit("host:cancel", { code });
    navigate(location.key === "default" ? "/dashboard" : -1);
  }

  function applySync(s) {
    playersRef.current = s.players;
    setPlayers(s.players);
    setTitle(s.quizTitle || "");
    if (s.phase === "lobby") setPhase("lobby");
    else if (s.phase === "question") {
      setQuestion(s.question);
      setResults(null);
      setCounts({});
      setAnswered({ answered: s.answeredCount, total: s.total });
      setPhase("question");
      start(s.remaining);
    } else if (s.phase === "results") {
      setQuestion(s.question);
      setResults({ correctOptionIds: s.correctOptionIds, leaderboard: s.leaderboard });
      setCounts(s.counts || {});
      setBoard(s.leaderboard);
      setAnswered({ answered: s.answeredCount, total: s.total });
      setPhase("results");
    } else if (s.phase === "over") {
      setBoard(s.leaderboard);
      setPhase("over");
    }
  }

  if (replaced) return <IdleScreen dark onReclaim={reclaim} />;

  if (phase === "over") {
    return (
      <FinalBoard key="over" players={board} host subtitle={`${title ? title + " · " : ""}${board.length} ${plural(board.length, "игрок", "игрока", "игроков")}`}>
        <button className="blitz-btn blitz-btn--green" onClick={() => navigate("/dashboard")}><Icon name="home" size={17} />В кабинет</button>
      </FinalBoard>
    );
  }

  if (phase === "lobby") {
    return (
      <div className="blitz-host blitz-host--center" key="lobby">
        <div className="blitz-host-lobby">
          <div className="blitz-host-join">
            <p className="blitz-host-hint">Присоединяйтесь по коду комнаты</p>
            <div className="blitz-host-code">{code}</div>
            <div className="blitz-host-live"><span className="blitz-host-live__dot" />{players.length} в игре</div>
          </div>

          <div className="blitz-host-players">
            {players.map((p, i) => (
              <div key={i} className="blitz-host-pill" style={{ transform: `rotate(${PILL_ROT[i % PILL_ROT.length]}deg)`, "--i": i }}>
                <span className="blitz-host-pill__av" style={{ background: avatarColor(p.nickname) }}>{initial(p.nickname)}</span>
                <b>{p.nickname}</b>
              </div>
            ))}
          </div>

          <div className="blitz-host-actions">
            <button className="blitz-host-start" disabled={players.length === 0} onClick={() => socket.emit("host:start", { code })}>
              <Icon name="play" size={22} />Начать игру
            </button>
            <button className="blitz-host-cancel" onClick={cancel}><Icon name="close" size={16} />Отменить</button>
          </div>
        </div>
      </div>
    );
  }

  const reveal = phase === "results" && results;
  const tg = question ? timerGeometry(timeLeft, question.timeLimit) : {};
  const q = question.question;

  return (
    <div className="blitz-host blitz-host--game" key="game">
      <div className="blitz-stage">
      <div className="blitz-hbar">
        <div className="blitz-hbar__left">
          <span className="blitz-hqnum">
            <span className="blitz-hqnum__label">Вопрос</span>
            <span className="blitz-hqnum__value">{question.index + 1}/{question.total}</span>
          </span>
          {title && <span className="blitz-htitle" title={title}>{title}</span>}
        </div>
        <div className="blitz-hbar__right">
          <span className="blitz-hans">
            <Icon name="people" size={20} color="#7fe0a8" />
            <span className="blitz-hans__label">ответили</span>
            <span className="blitz-hans__score"><b>{answered.answered}</b> / {answered.total}</span>
          </span>
        </div>
      </div>

      <div className="blitz-hmid">
        {!reveal && (
          <div className="blitz-hring">
            <svg width="128" height="128" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="68" fill="none" stroke="#3c4d46" strokeWidth="14" />
              <circle cx="80" cy="80" r="68" fill="none" stroke="var(--clr-yellow)" strokeWidth="14" strokeLinecap="round" strokeDasharray={tg.circ} strokeDashoffset={tg.offset} transform="rotate(-90 80 80)" style={{ transition: "stroke-dashoffset 1s linear" }} />
            </svg>
            <div className="blitz-hring__num">{timeLeft}</div>
          </div>
        )}
        <LineLimitedBlock as="h1" className="blitz-hq" lines={3} key={question.index}>{q.text}</LineLimitedBlock>
      </div>

      {q.type === "IMAGE" && q.imageUrl && !reveal && (
        <img className="blitz-play__img" src={q.imageUrl} alt="" style={{ maxHeight: 160 }} />
      )}

      <div className="blitz-htiles" ref={tilesRef} style={tilesStacked ? { gridTemplateColumns: "minmax(min-content, 1fr)" } : undefined} key={question.index}>
        {q.options.map((o, i) => {
          const ok = reveal && results.correctOptionIds.includes(o.id);
          const dim = reveal && !ok;
          return (
            <div key={o.id} className={`blitz-htile${dim ? " dim" : ""}${ok ? " ok" : ""}`} style={{ background: SUIT_COLORS[i % 4], "--i": i }}>
              <Suit i={i} color="#fff" size={36} />
              <LineLimitedBlock as="span" className="blitz-htile__text" lines={2}>{o.text}</LineLimitedBlock>
              {reveal && <span className={`blitz-htile__cnt${ok ? " ok" : ""}`}>{counts[o.id] || 0}</span>}
            </div>
          );
        })}
      </div>

      {reveal && (
        <button className="blitz-hnext" onClick={() => socket.emit("host:next", { code })}>
          {question.index + 1 >= question.total ? <><Icon name="trophy" size={18} />Показать итоги</> : "Следующий вопрос →"}
        </button>
      )}
      </div>
    </div>
  );
}

const PILL_ROT = [-2, 1.5, -1, 2, -2.5, 1];
