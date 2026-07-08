import { useState } from "react";
import Icon from "../Icon";
import Suit from "../Suit";
import { LineLimitedText } from "../LineLimitedBlock";
import Segmented from "./Segmented";

export default function QuestionForm({ initial, n, shuffle, isNew, onSave, onCancel }) {
  const [text, setText] = useState(initial.text);
  const [type, setType] = useState(initial.type);
  const [imageUrl, setImageUrl] = useState(initial.imageUrl || "");
  const [imgOk, setImgOk] = useState(true);
  const [multiple, setMultiple] = useState(initial.multiple);
  const [options, setOptions] = useState(initial.options.map((o) => ({ ...o })));
  const [error, setError] = useState("");
  const [removingOpt, setRemovingOpt] = useState(null);

  const updateOption = (i, value) => setOptions((o) => o.map((x, idx) => (idx === i ? { ...x, text: value } : x)));
  const toggleCorrect = (i) =>
    setOptions((o) => o.map((x, idx) => (multiple ? (idx === i ? { ...x, isCorrect: !x.isCorrect } : x) : { ...x, isCorrect: idx === i })));
  const addOption = () => setOptions((o) => (o.length >= 4 ? o : [...o, { text: "", isCorrect: false }]));
  const removeOption = (target) => {
    setRemovingOpt(target);
    setTimeout(() => {
      setOptions((o) => o.filter((x) => x !== target));
      setRemovingOpt((cur) => (cur === target ? null : cur));
    }, 160);
  };

  function changeMultiple(val) {
    setMultiple(val);
    if (!val) {
      setOptions((o) => {
        const first = o.findIndex((x) => x.isCorrect);
        return o.map((x, i) => ({ ...x, isCorrect: i === first }));
      });
    }
  }

  function submit() {
    setError("");
    if (!text.trim()) return setError("Введите текст вопроса");
    const clean = options.map((o) => ({ ...o, text: o.text.trim() })).filter((o) => o.text);
    if (clean.length < 2) return setError("Заполните минимум 2 варианта");
    if (!clean.some((o) => o.isCorrect)) return setError("Отметьте правильный ответ");
    onSave({ text: text.trim(), type, imageUrl: type === "IMAGE" ? imageUrl.trim() : "", multiple, options: clean });
  }

  return (
    <div className="blitz-qeditor">
      <div className="blitz-qeditor__head"><span className="blitz-qbadge sm">{n}</span>{isNew ? "Новый вопрос" : "Редактирование вопроса"}</div>

      <div className="blitz-label">Текст вопроса</div>
      <input className="blitz-input" style={{ marginBottom: 14 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Какой город — столица Австралии?" maxLength={150} />

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 16 }}>
        <div>
          <div className="blitz-label">Тип</div>
          <Segmented value={type} onChange={setType} options={[{ value: "TEXT", label: "Текст" }, { value: "IMAGE", label: "Изображение" }]} />
        </div>
        <div>
          <div className="blitz-label">Правильных ответов</div>
          <Segmented value={multiple} onChange={changeMultiple} options={[{ value: false, label: "Один" }, { value: true, label: "Несколько" }]} />
        </div>
      </div>

      {type === "IMAGE" && (
        <div className="blitz-imgfield" style={{ marginBottom: 16 }}>
          <div className="blitz-label">Ссылка на изображение</div>
          <input className="blitz-input" value={imageUrl} onChange={(e) => { setImageUrl(e.target.value); setImgOk(true); }} placeholder="https://..." maxLength={500} />
          {imageUrl.trim() && imgOk && <img className="blitz-qpreview" src={imageUrl.trim()} alt="" onError={() => setImgOk(false)} />}
          {imageUrl.trim() && !imgOk && (
            <LineLimitedText as="div" className="blitz-preview-err" lines={3}>Не удалось загрузить изображение по ссылке</LineLimitedText>
          )}
        </div>
      )}

      <div className="blitz-label" style={{ marginBottom: 8 }}>Варианты ответа</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {options.map((o, i) => (
          <div key={i} className={`blitz-opt${removingOpt === o ? " removing" : ""}`}>
            {shuffle ? (
              <img className="blitz-ic-img" src="/icons/suit-blank.svg" width={26} height={26} alt="" />
            ) : (
              <Suit i={i} size={26} />
            )}
            <input className="blitz-opt__input" value={o.text} onChange={(e) => updateOption(i, e.target.value)} placeholder={`Вариант ${i + 1}`} maxLength={80} />
            <div className={`blitz-opt__check${multiple ? " blitz-opt__check--multi" : ""}${o.isCorrect ? " on" : ""}`} onClick={() => toggleCorrect(i)} title="Правильный ответ">
              {o.isCorrect && <Icon name="check" size={17} color="#fff" />}
            </div>
            <button className="blitz-opt__x" onClick={() => removeOption(o)} disabled={options.length <= 2} title="Удалить вариант"><Icon name="close" size={15} color="#EF4444" /></button>
          </div>
        ))}
      </div>

      {options.length < 4 && (
        <button type="button" className="blitz-add" style={{ marginTop: 12 }} onClick={addOption}><Icon name="plus" size={15} />Добавить вариант</button>
      )}

      {error && (
        <div className="blitz-error" style={{ marginTop: 14 }}>
          <Icon name="alert" size={16} color="#EF4444" />
          <LineLimitedText className="blitz-error__text" lines={3}>{error}</LineLimitedText>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
        <button className="blitz-btn blitz-btn--primary blitz-btn--sm" onClick={submit}><Icon name="check" size={15} />Готово</button>
        <button className="blitz-btn blitz-btn--sm" onClick={onCancel}>Отмена</button>
      </div>
    </div>
  );
}
