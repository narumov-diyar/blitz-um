import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { api } from "../api";
import { useModal } from "../modal";
import Dropdown from "../components/Dropdown";
import AutoTextarea from "../components/AutoTextarea";
import Icon from "../components/Icon";
import Suit from "../components/Suit";
import { LineLimitedText } from "../components/LineLimitedBlock";
import Segmented from "../components/quiz-editor/Segmented";
import TimeSlider from "../components/quiz-editor/TimeSlider";
import QuestionRow from "../components/quiz-editor/QuestionRow";
import QuestionForm from "../components/quiz-editor/QuestionForm";

const CATEGORIES = ["Общие знания", "География", "Наука", "История", "Кино", "Спорт", "Музыка"];

const CAT_META = {
  "География": { icon: "cat_geo", color: "#2B5BFF" },
  "История": { icon: "cat_hist", color: "#C0820E" },
  "Наука": { icon: "cat_sci", color: "#16B364" },
  "Кино": { icon: "cat_kino", color: "#8B5CF6" },
  "Спорт": { icon: "cat_sport", color: "#EF4444" },
  "Музыка": { icon: "cat_music", color: "#F59E0B" },
};
const catMeta = (c) => CAT_META[c] || { icon: "cat_gen", color: "#1F2430" };

const newDraft = () => ({ title: "Новый квиз", category: "Общие знания", timePerQuestion: 20, rules: "", shuffleOptions: true, questions: [] });

const blankQuestion = () => ({
  text: "", type: "TEXT", imageUrl: "", multiple: false,
  options: [{ text: "", isCorrect: false }, { text: "", isCorrect: false }],
});

function toDraft(data) {
  return {
    title: data.title,
    category: data.category,
    timePerQuestion: data.timePerQuestion,
    rules: data.rules || "",
    shuffleOptions: data.shuffleOptions,
    questions: data.questions.map((q) => ({
      _key: String(q.id),
      text: q.text,
      type: q.type,
      imageUrl: q.imageUrl || "",
      multiple: q.multiple,
      options: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
    })),
  };
}

const serialize = (d) => JSON.stringify({ ...d, questions: d.questions.map(({ _key, ...q }) => q) });

export default function QuizEditor() {
  const { id } = useParams();
  const { token } = useAuth();
  const { showAlert, showConfirm } = useModal();
  const navigate = useNavigate();
  const isNew = id === "new";
  const [draft, setDraft] = useState(isNew ? newDraft() : null);
  const [baseline, setBaseline] = useState(isNew ? newDraft() : null);
  const [editing, setEditing] = useState(null);
  const [pending, setPending] = useState(null);
  const [removing, setRemoving] = useState(null);
  const stackRef = useRef(null);
  const flipRef = useRef(new Map());

  useEffect(() => {
    if (isNew) return;
    api(`/quizzes/${id}`, { token })
      .then((data) => {
        const d = toDraft(data);
        setDraft(d);
        setBaseline(d);
      })
      .catch(() => navigate("/dashboard"));
  }, [id]);

  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const seen = new Set();
    stack.querySelectorAll("[data-fkey]").forEach((el) => {
      const key = el.dataset.fkey;
      seen.add(key);
      const prev = flipRef.current.get(key);
      const top = el.offsetTop;
      flipRef.current.set(key, top);
      if (prev == null || prev === top) return;
      el.style.transition = "none";
      el.style.transform = `translateY(${prev - top}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform 0.26s cubic-bezier(.22,.61,.36,1)";
        el.style.transform = "";
      });
    });
    flipRef.current.forEach((_, key) => seen.has(key) || flipRef.current.delete(key));
  }, [draft?.questions, editing]);

  if (!draft) return null;
  const set = (field, value) => setDraft((d) => ({ ...d, [field]: value }));
  const changed = serialize(draft) !== serialize(baseline);
  const canSave = isNew || changed;
  const draftReady = draft.title.trim() !== "" && draft.questions.length > 0;
  const savedReady = baseline.title.trim() !== "" && baseline.questions.length > 0;
  const categoryOptions = CATEGORIES.includes(draft.category) ? CATEGORIES : [draft.category, ...CATEGORIES];

  async function persist() {
    const body = { ...draft, questions: draft.questions.map(({ _key, ...q }) => q) };
    try {
      if (isNew) return await api("/quizzes", { method: "POST", token, body });
      return await api(`/quizzes/${id}`, { method: "PUT", token, body });
    } catch (err) {
      showAlert(err.message);
      return null;
    }
  }

  async function save() {
    const data = await persist();
    if (!data) return;
    if (isNew) navigate(`/quizzes/${data.id}`, { replace: true });
    else {
      const d = toDraft(data);
      setDraft(d);
      setBaseline(d);
    }
  }

  async function doLaunch(quizId) {
    try {
      const { code } = await api(`/quizzes/${quizId}/launch`, { method: "POST", token });
      navigate(`/host/${code}`);
    } catch (err) {
      showAlert(err.message);
    }
  }

  const handleBack = () => (changed ? setPending("back") : navigate("/dashboard"));
  const handleLaunch = () => (canSave ? setPending("launch") : doLaunch(id));

  async function resolve(saveFirst) {
    const action = pending;
    setPending(null);
    if (saveFirst) {
      const data = await persist();
      if (!data) return;
      if (action === "back") navigate("/dashboard");
      else doLaunch(data.id);
    } else if (action === "back") {
      navigate("/dashboard");
    } else {
      doLaunch(id);
    }
  }

  function saveQuestion(data) {
    setDraft((d) => {
      const questions = [...d.questions];
      if (editing === "new") questions.push({ _key: crypto.randomUUID(), ...data });
      else questions[editing] = { ...questions[editing], ...data };
      return { ...d, questions };
    });
    setEditing(null);
  }

  async function removeQuestion(i) {
    const key = draft.questions[i]._key;
    if (!(await showConfirm("Удалить вопрос?"))) return;
    setRemoving(key);
    setTimeout(() => {
      setDraft((d) => ({ ...d, questions: d.questions.filter((q) => q._key !== key) }));
      setRemoving(null);
    }, 160);
  }

  function moveQuestion(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= draft.questions.length) return;
    setDraft((d) => {
      const questions = [...d.questions];
      [questions[i], questions[j]] = [questions[j], questions[i]];
      return { ...d, questions };
    });
    if (editing === i) setEditing(j);
    else if (editing === j) setEditing(i);
  }

  return (
    <div className="blitz">
      <div className="blitz-ed-bar">
        <div className="blitz-ed-bar__inner">
          <button className="blitz-btn blitz-btn--sm blitz-collapse" onClick={handleBack}><Icon name="back" size={16} /><span className="blitz-txt">Назад</span></button>
          <div className="blitz-ed-actions">
            <button className="blitz-save blitz-collapse" onClick={save} disabled={!canSave || !draftReady}>
              <Icon name="save" size={16} /><span className="blitz-txt">{canSave ? "Сохранить" : "Сохранено"}</span>
            </button>
            <button className="blitz-btn blitz-btn--green blitz-btn--sm blitz-collapse" onClick={handleLaunch} disabled={!draftReady && !savedReady}><Icon name="play" size={15} /><span className="blitz-txt">Запустить</span></button>
          </div>
        </div>
      </div>

      <div className="blitz-edwrap">
        <div className="blitz-panel">
          <div className="blitz-row2 blitz-row2--main">
            <div>
              <div className="blitz-label">Название квиза</div>
              <input className="blitz-input" style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 17 }} value={draft.title} onChange={(e) => set("title", e.target.value)} maxLength={60} />
            </div>
            <div>
              <div className="blitz-label">Категория</div>
              <Dropdown value={draft.category} onChange={(v) => set("category", v)} options={categoryOptions.map((c) => ({ value: c, label: c, ...catMeta(c) }))} />
            </div>
          </div>

          <div className="blitz-row2 blitz-row2--controls" style={{ marginTop: 18 }}>
            <div className="blitz-ctl">
              <div className="blitz-ctl__label"><Icon name="clock" size={17} />Время на вопрос</div>
              <TimeSlider value={draft.timePerQuestion} onChange={(v) => set("timePerQuestion", v)} />
            </div>
            <div className="blitz-ctl">
              <div className="blitz-ctl__label" style={{ marginBottom: 10 }}>Порядок вариантов ответа</div>
              <Segmented
                cls="blitz-toggle"
                value={draft.shuffleOptions}
                onChange={(v) => set("shuffleOptions", v)}
                options={[
                  { value: true, label: <><Icon name="shuffle" size={16} /><span className="blitz-txt">Перемешивать</span></>, fill: "var(--clr-indigo)" },
                  { value: false, label: "Как создано" },
                ]}
              />
              {draft.shuffleOptions && (
                <div className="blitz-suits-note">
                  <div className="blitz-suits">{[0, 1, 2, 3].map((i) => <Suit key={i} i={i} size={22} />)}</div>
                  <span className="blitz-hand">в игре порядок случайный</span>
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <div className="blitz-label">Правила</div>
            <AutoTextarea className="blitz-input" value={draft.rules} onChange={(e) => set("rules", e.target.value)} placeholder="Очки начисляются за скорость и точность." maxLength={500} />
          </div>
        </div>

        <div>
          <div style={{ marginBottom: 14 }}><span className="blitz-mark">Вопросы · {draft.questions.length}</span></div>
          <div className="stack" ref={stackRef}>
            {draft.questions.map((q, i) =>
              editing === i ? (
                <QuestionForm key={q._key} n={i + 1} initial={draft.questions[i]} shuffle={draft.shuffleOptions} onSave={saveQuestion} onCancel={() => setEditing(null)} />
              ) : (
                <QuestionRow
                  key={q._key}
                  question={q}
                  n={i + 1}
                  removing={q._key === removing}
                  first={i === 0}
                  last={i === draft.questions.length - 1}
                  onEdit={() => setEditing(i)}
                  onRemove={() => removeQuestion(i)}
                  onUp={() => moveQuestion(i, -1)}
                  onDown={() => moveQuestion(i, 1)}
                />
              )
            )}
            {editing === "new" && (
              <QuestionForm key="new" isNew n={draft.questions.length + 1} initial={blankQuestion()} shuffle={draft.shuffleOptions} onSave={saveQuestion} onCancel={() => setEditing(null)} />
            )}
          </div>
          {editing !== "new" && (
            <button className="blitz-addq" style={{ marginTop: 14 }} onClick={() => setEditing("new")}><Icon name="plus" size={18} color="#2B5BFF" />Добавить вопрос</button>
          )}
        </div>
      </div>

      {pending && createPortal(
        <div className="blitz-overlay">
          <div className="blitz-modal">
            <div className="blitz-modal__title">
              {draftReady ? "Сохранить изменения?" : "Квиз не готов"}
            </div>
            <LineLimitedText as="div" className="blitz-modal__body" lines={2}>
              {draftReady
                ? `${isNew ? "Новый квиз ещё не сохранён." : "Вы изменили квиз."} ${pending === "launch" ? "Запустить" : "Выйти"} с сохранением?`
                : "Добавьте название и хотя бы один вопрос, чтобы сохранить квиз."}
            </LineLimitedText>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button className="blitz-btn blitz-btn--primary blitz-btn--block" onClick={() => resolve(true)} disabled={!draftReady}><Icon name="save" size={16} />Сохранить и {pending === "launch" ? "запустить" : "выйти"}</button>
              <button className="blitz-btn blitz-btn--block" onClick={() => resolve(false)} disabled={pending === "launch" && !savedReady}>{pending === "launch" ? "Запустить без сохранения" : "Без сохранения"}</button>
              <button className="blitz-btn blitz-btn--block" onClick={() => setPending(null)}>Отмена</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
