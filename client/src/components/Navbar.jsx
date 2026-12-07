import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Landmark, Menu, X, Languages } from "lucide-react";
import { useLang } from "../LangContext.jsx";
import { useAuth } from "../Auth.jsx";

export default function Navbar() {
  const { t, toggleLang } = useLang();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = [
    { to: "/", label: t.navHome },
    { to: "/schemes", label: t.navSchemes },
    { to: "/eligibility", label: t.navEligibility },
    { to: "/chat", label: t.navChat },
  ];

  return (
    <header className="header">
      <div className="tricolor" />
      <div className="container nav-row">
        <Link to="/" className="brand" onClick={close}>
          <Landmark size={34} />
          <span>
            <strong>{t.siteName}</strong>
            <small>{t.govt}</small>
          </span>
        </Link>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} onClick={close}>
              {l.label}
            </NavLink>
          ))}

          {user ? (
            <>
              <span className="nav-user">{t.hello}, {user.name}</span>
              <button className="nav-btn" onClick={() => { logout(); close(); }}>
                {t.navLogout}
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>{t.navLogin}</NavLink>
              <NavLink to="/register" onClick={close}>{t.navRegister}</NavLink>
            </>
          )}
        </nav>

        <button className="lang-btn" onClick={toggleLang} aria-label="Toggle language">
          <Languages size={18} /> {t.toggle}
        </button>

        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label={t.menu}>
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>
    </header>
  );
}
