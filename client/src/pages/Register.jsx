import { useState } from "react";
import { Link, useNavigate, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth";
import Logo from "../components/Logo";
import Icon from "../components/Icon";
import { LineLimitedText } from "../components/LineLimitedBlock";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "PARTICIPANT" });
  const [error, setError] = useState("");

  if (user) return <Navigate to="/" replace />;

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate(next || "/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="blitz blitz-auth">
      <form className="blitz-card" style={{ width: "100%", maxWidth: 480 }} onSubmit={submit}>
        <Logo size={50} />
        <h1 className="blitz-h1" style={{ marginTop: 14 }}>Создать аккаунт</h1>
        <p className="blitz-sub" style={{ margin: "4px 0 20px" }}>Присоединяйтесь и играйте вместе</p>

        {error && (
          <div className="blitz-error" style={{ marginBottom: 14 }}>
            <Icon name="alert" size={16} color="#EF4444" />
            <LineLimitedText className="blitz-error__text" lines={3}>{error}</LineLimitedText>
          </div>
        )}

        <div className="blitz-label">Имя</div>
        <input className="blitz-input" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Анна Петрова" required maxLength={24} style={{ marginBottom: 12 }} />

        <div className="blitz-label">Email</div>
        <input className="blitz-input" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@mail.ru" required maxLength={254} style={{ marginBottom: 12 }} />

        <div className="blitz-label">Пароль</div>
        <input className="blitz-input" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="••••••••" minLength={6} maxLength={72} required />
        <div className="blitz-hint" style={{ margin: "5px 0 18px" }}>Минимум 6 символов</div>

        <div className="blitz-label" style={{ marginBottom: 8 }}>Кто вы?</div>
        <div className="blitz-role-grid" style={{ marginBottom: 20 }}>
          <RoleCard active={form.role === "ORGANIZER"} onClick={() => update("role", "ORGANIZER")} title="Организатор" sub="Создаю квизы" icon="pencil" />
          <RoleCard active={form.role === "PARTICIPANT"} onClick={() => update("role", "PARTICIPANT")} title="Участник" sub="Играю в квизы" icon="people" />
        </div>

        <button className="blitz-btn blitz-btn--primary blitz-btn--block"><Icon name="login" size={17} />Зарегистрироваться</button>

        <p className="blitz-foot" style={{ marginTop: 16 }}>
          Уже есть аккаунт? <Link className="blitz-link" to={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}>Войти</Link>
        </p>
      </form>
    </div>
  );
}

function RoleCard({ active, onClick, title, sub, icon }) {
  const color = active ? "#2B5BFF" : "#6B7080";
  return (
    <button type="button" onClick={onClick} className={`blitz-role${active ? " on" : ""}`}>
      <div className="blitz-role__check">
        {active && <Icon name="check" size={13} color="#fff" />}
      </div>
      <Icon name={icon === "pencil" ? "edit" : "people"} size={28} color={color} />
      <div className="blitz-role__title">{title}</div>
      <div className="blitz-role__sub">{sub}</div>
    </button>
  );
}
