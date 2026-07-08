import { useState } from "react";
import { Link, useNavigate, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth";
import Logo from "../components/Logo";
import Icon from "../components/Icon";
import { LineLimitedText } from "../components/LineLimitedBlock";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate(next || "/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="blitz blitz-auth">
      <form className="blitz-card" style={{ width: "100%", maxWidth: 430 }} onSubmit={submit}>
        <Logo />
        <h1 className="blitz-h1" style={{ marginTop: 18 }}>С возвращением</h1>
        <p className="blitz-sub" style={{ margin: "4px 0 22px" }}>Войдите в свой кабинет</p>

        <div className="blitz-label">Email</div>
        <input className="blitz-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mail.ru" required maxLength={254} style={{ marginBottom: 14 }} />

        <div className="blitz-label">Пароль</div>
        <input className={`blitz-input${error ? " err" : ""}`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required maxLength={72} />

        {error && (
          <div className="blitz-error" style={{ marginTop: 10 }}>
            <Icon name="alert" size={16} color="#EF4444" />
            <LineLimitedText className="blitz-error__text" lines={3}>{error}</LineLimitedText>
          </div>
        )}

        <button className="blitz-btn blitz-btn--primary blitz-btn--block" style={{ marginTop: 18 }}><Icon name="login" size={17} />Войти</button>

        <p className="blitz-foot" style={{ marginTop: 18 }}>
          Нет аккаунта? <Link className="blitz-link" to={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}>Регистрация</Link>
        </p>
      </form>
    </div>
  );
}
