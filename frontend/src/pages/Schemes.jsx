import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SchemeCard from "../components/SchemeCard";
import { CATEGORIES } from "../data/categories";
import { L } from "../data/schemeLabels";
import { fetchSchemes } from "../services/schemeApi";
import { useLang } from "../context/LangContext";
import "../styles/Schemes.css";
import { localize } from "../utils/localize";

export default function Schemes() {
  const { lang } = useLang();
  const t = L[lang];
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const [search, setSearch] = useState("");
  const [schemes, setSchemes] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    setStatus("loading");
    const timer = setTimeout(() => {
      fetchSchemes({ search, category })
        .then((data) => { setSchemes(data); setStatus("ok"); })
        .catch(() => setStatus("error"));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  const pick = (name) => setParams(name ? { category: name } : {});

  return (
    <main className="page">
      <h1>{t.schemesTitle}</h1>
      <input className="search" type="search" value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} />

      <div className="chips">
        <button className={`chip ${!category ? "chip--on" : ""}`} onClick={() => pick("")}>{t.all}</button>
        {CATEGORIES.map((c) => (
          <button key={c.key} className={`chip ${category === c.name ? "chip--on" : ""}`}
            onClick={() => pick(c.name)}>
            <span aria-hidden="true">{c.icon}</span> {lang === "te" ? c.te : c.name}
          </button>
        ))}
      </div>

      {status === "loading" && <p className="note">{t.loading}</p>}
      {status === "error" && <p className="note note--error">{t.error}</p>}
      {status === "ok" && schemes.length === 0 && <p className="note">{t.noResults}</p>}

      <div className="grid">
        {schemes.map((s) => <SchemeCard key={s._id} scheme={localize(s, lang)} lang={lang} />)}
    
      </div>
    </main>
  );
}