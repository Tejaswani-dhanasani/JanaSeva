import { useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES } from "../data/categories";
import { L } from "../data/schemeLabels";
import { checkEligibility } from "../services/schemeApi";
import { useLang } from "../context/LangContext";
import { teName, translateReason } from "../utils/localize";
import "../styles/Schemes.css";

export default function EligibilityChecker() {
  const { lang } = useLang();
  const t = L[lang];
  const [income, setIncome] = useState("");
  const [category, setCategory] = useState("");
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (income === "") return setError(t.needIncome);
    setError("");
    setBusy(true);
    try {
      setResults(await checkEligibility({ income: Number(income), category }));
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  }

  const eligibleCount = results ? results.filter((r) => r.eligible).length : 0;
  const sorted = results ? [...results].sort((a, b) => b.eligible - a.eligible) : [];

  return (
    <main className="page">
      <h1>{t.eligTitle}</h1>
      <p>{t.eligIntro}</p>

      <form className="panel form" onSubmit={submit}>
        <label>{t.income}
          <input type="number" min="0" value={income} onChange={(e) => setIncome(e.target.value)} />
        </label>
        <label>{t.category}
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{t.choose}</option>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.icon} {lang === "te" ? c.te : c.name}</option>
            ))}
          </select>
        </label>
        {error && <p className="note note--error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? t.checking : t.check}</button>
      </form>

      {results && (
        <>
          <p className="summary">{t.summary(eligibleCount, results.length)}</p>
          <ul className="results">
            {sorted.map((r) => (
              <li key={r.schemeId || r.name} className={r.eligible ? "res res--yes" : "res res--no"}>
                <div className="res__head">
                  <Link to={`/schemes/${r.schemeId}`}>{teName(r.name, lang)}</Link>
                  <span className="badge">{r.eligible ? `✔ ${t.eligible}` : `✖ ${t.notEligible}`}</span>
                </div>
               {!r.eligible && <ul>{r.reasons?.map((x, i) => <li key={i}>{translateReason(x, lang)}</li>)}</ul>}
               
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}