import { createContext, useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, UserPlus } from "lucide-react";
import { useLang } from "./LangContext.jsx";
import "./Auth.css";

/* ---------- Login state, available everywhere via useAuth() ---------- */
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const saveLogin = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, saveLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

/* ---------- Login / Register page ---------- */
export default function Auth({ mode }) {
  const { t } = useLang();
  const { saveLogin } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === "register";

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) return setError(t.passwordShort);
    if (isRegister && form.password !== form.confirm) return setError(t.passwordMismatch);

    const body = isRegister
      ? { name: form.name, email: form.email, password: form.password }
      : { email: form.email, password: form.password };

    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || t.authError);
      saveLogin(data); // expects { token, user: { name, email } }
      navigate("/");
    } catch (err) {
      setError(err.message || t.authError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="auth-icon">{isRegister ? <UserPlus size={44} /> : <LogIn size={44} />}</div>
        <h1>{isRegister ? t.registerTitle : t.loginTitle}</h1>

        {isRegister && (
          <label>
            {t.fullName}
            <input name="name" value={form.name} onChange={onChange} required autoComplete="name" />
          </label>
        )}

        <label>
          {t.email}
          <input type="email" name="email" value={form.email} onChange={onChange} required autoComplete="email" />
        </label>

        <label>
          {t.password}
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            required
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
        </label>

        {isRegister && (
          <label>
            {t.confirmPassword}
            <input type="password" name="confirm" value={form.confirm} onChange={onChange} required autoComplete="new-password" />
          </label>
        )}

        {error && <p className="error">{error}</p>}

        <button className="btn btn-primary auth-submit" disabled={loading}>
          {loading ? "..." : isRegister ? t.registerBtn : t.loginBtn}
        </button>

        <p className="auth-switch">
          {isRegister ? t.haveAccount : t.noAccount}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? t.navLogin : t.navRegister}
          </Link>
        </p>
      </form>
    </div>
  );
}
