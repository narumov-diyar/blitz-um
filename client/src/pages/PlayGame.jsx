import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { socket } from "../socket";
import { useAuth } from "../auth";
import { useCountdown } from "../useCountdown";
import { useLineLimitMinWidth } from "../useLineLimit";
import { useGridStack } from "../useGridStack";
import { getClientId } from "../utils";
import FinalBoard from "../components/FinalBoard";
import IdleScreen from "../components/IdleScreen";
import ConnectingScreen from "../components/play-game/ConnectingScreen";
import ErrorScreen from "../components/play-game/ErrorScreen";
import CancelledScreen from "../components/play-game/CancelledScreen";
import LockedScreen from "../components/play-game/LockedScreen";
import WaitingScreen from "../components/play-game/WaitingScreen";
import QuestionScreen from "../components/play-game/QuestionScreen";
import PlayerResult from "../components/play-game/PlayerResult";
import Icon from "../components/Icon";

export default function PlayGame() {
  const { code } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [phase, setPhase] = useState("connecting");
  const [error, setError] = useState("");
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState([]);
  const [locked, setLocked] = useState(false);
  const [correct, setCorrect] = useState(null);
  const [gained, setGained] = useState(0);
  const [correctIds, setCorrectIds] = useState([]);
  const [answeredInfo, setAnsweredInfo] = useState(null);
  const [board, setBoard] = useState([]);
  const [playerCount, setPlayerCount] = useState(0);
  const [info, setInfo] = useState({ title: "", category: "", rules: "" });
  const [replaced, setReplaced] = useState(false);
  const { timeLeft, start, stop } = useCountdown();
  const waitTitleRef = useRef(null);
  const waitQuizRef = useRef(null);
  const tilesRef = useRef(null);
  const tilesStacked = useGridStack(tilesRef, [question?.index]);

  useLineLimitMinWidth(waitTitleRef, info.title, { enabled: phase === "waiting", lines: 2, targetRef: waitQuizRef });

  function joinGame() {
    socket.emit("player:join", { code, nickname: user.name, userId: user.id, clientId: getClientId() });
  }

  useEffect(() => {
    socket.connect();

    socket.on("error_msg", (msg) => { setError(msg); setPhase("error"); });
    socket.on("lobby:update", (list) => setPlayerCount(list.length));
    socket.on("game:question", (q) => {
      setQuestion(q);
      setSelected([]);
      setLocked(false);
      setCorrect(null);
      setGained(0);
      setCorrectIds([]);
      setAnsweredInfo(null);
      setPhase("question");
      start(q.timeLimit);
    });
    socket.on("answer:received", (r) => { setCorrect(r.correct); setGained(r.gained); setLocked(true); });
    socket.on("game:answered", (r) => setAnsweredInfo(r));
    socket.on("question:results", (r) => { stop(); setCorrectIds(r.correctOptionIds); setPhase("results"); });
    socket.on("game:over", (r) => { setBoard(r.leaderboard); setPhase("over"); });
    socket.on("game:cancelled", () => setPhase("cancelled"));
    socket.on("session:replaced", () => setReplaced(true));
    socket.on("state:sync", applySync);

    joinGame();

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, []);

  function applySync(s) {
    setPlayerCount(s.players.length);
    setInfo({ title: s.quizTitle || "", category: s.category || "", rules: s.rules || "" });
    if (s.phase === "lobby") setPhase("waiting");
    else if (s.phase === "question") {
      setQuestion(s.question);
      setSelected([]);
      setLocked(s.answered);
      setCorrect(s.lastCorrect);
      setGained(s.lastGained || 0);
      setAnsweredInfo({ answered: s.answeredCount, total: s.total });
      setPhase("question");
      start(s.remaining);
    } else if (s.phase === "results") {
      setQuestion(s.question);
      setCorrect(s.lastCorrect);
      setGained(s.lastGained || 0);
      setCorrectIds(s.correctOptionIds);
      setPhase("results");
    } else if (s.phase === "over") {
      setBoard(s.leaderboard);
      setPhase("over");
    }
  }

  function pick(id) {
    if (locked) return;
    if (question.question.multiple) {
      setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    } else {
      socket.emit("player:answer", { code, optionIds: [id] });
      setSelected([id]);
    }
  }

  function submitMultiple() {
    if (selected.length) socket.emit("player:answer", { code, optionIds: selected });
  }

  function reclaim() {
    joinGame();
    setReplaced(false);
  }

  function leave() {
    navigate("/profile");
  }

  const goToProfile = () => navigate("/profile");

  if (replaced) return <IdleScreen onReclaim={reclaim} />;

  if (phase === "connecting") return <ConnectingScreen />;
  if (phase === "error") return <ErrorScreen error={error} onHome={goToProfile} />;
  if (phase === "waiting") {
    return (
      <WaitingScreen
        info={info}
        playerCount={playerCount}
        waitTitleRef={waitTitleRef}
        waitQuizRef={waitQuizRef}
        onLeave={leave}
      />
    );
  }
  if (phase === "cancelled") return <CancelledScreen onHome={goToProfile} />;

  if (phase === "results") {
    const opts = question ? question.question.options : [];
    const correctOptions = opts.map((o, idx) => ({ idx, text: o.text, id: o.id })).filter((o) => correctIds.includes(o.id));
    const isLast = question && question.index + 1 >= question.total;
    return <PlayerResult correct={correct} gained={gained} isLast={isLast} correctOptions={correctOptions} />;
  }

  if (phase === "over") {
    return (
      <FinalBoard players={board} me={user.name}>
        <button className="blitz-btn blitz-btn--primary" onClick={goToProfile}><Icon name="trophy" size={17} />Мои результаты</button>
      </FinalBoard>
    );
  }

  if (locked) return <LockedScreen question={question} selected={selected} answeredInfo={answeredInfo} />;

  return (
    <QuestionScreen
      question={question}
      quizTitle={question.quizTitle || info.title}
      selected={selected}
      timeLeft={timeLeft}
      tilesRef={tilesRef}
      tilesStacked={tilesStacked}
      onPick={pick}
      onSubmitMultiple={submitMultiple}
    />
  );
}
