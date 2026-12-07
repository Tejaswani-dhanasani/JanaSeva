import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { L } from "../data/schemeLabels";
import { fetchScheme } from "../services/schemeApi";
import { useLang } from "../context/LangContext";
import { localize } from "../utils/localize";
import "../styles/Schemes.css";

export default function SchemeDetail() {
  const { id } = useParams();
  const { lang } = useLang();
  const t = L[lang];
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [checked, setChecked] = useState({});

  useEffect(() => {
    setStatus("loading");
    fetchScheme(id)
      .then((d) => { setData(d); setStatus("ok"); })
      .catch(() => setStatus("error"));
  }, [id]);

  if (status === "loading") return <main className="page"><p className="note">{t.loading}</p></main>;
  if (status === "error") return <main className="page"><p className="note note--error">{t.notFound}</p></main>;

  const scheme = localize(data, lang);

  const date = scheme.lastUpdated
    ? new Date(scheme.lastUpdated).toLocaleDateString(lang === "te" ? "te-IN" : "en-IN",
        { day: "numeric", month: "long", year: "numeric" })
    : "-";

  return (
    <main className="page">
      <Link to="/schemes" className="back">← {t.back}</Link>
      <h1>{scheme.name}</h1>
      <p className="scheme-card__cat">{scheme.category}</p>

      <section className="panel"><h2>{t.about}</h2><p>{scheme.description}</p></section>

      <section className="panel panel--benefit">
        <h2>{t.benefit}</h2>
        <p>{scheme.benefit}</p>
        <p><strong>{t.deliveredBy}:</strong> {scheme.deliveredBy}</p>
      </section>

      <section className="panel">
        <h2>{t.eligibility}</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t.criteria}</th><th>{t.condition}</th></tr></thead>
            <tbody>
              {scheme.eligibility?.map((e, i) => (
                <tr key={i}><td>{e.criteria}</td><td>{e.condition}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>{t.documents}</h2>
        <ul className="checklist">
          {scheme.documents?.map((d, i) => (
            <li key={i}>
              <label>
                <input type="checkbox" checked={!!checked[i]}
                  onChange={() => setChecked({ ...checked, [i]: !checked[i] })} />
                {d}
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>{t.ineligibility}</h2>
        <ul>{scheme.ineligibility?.map((x, i) => <li key={i}>{x}</li>)}</ul>
      </section>

      <section className="panel">
        <h2>{t.steps}</h2>
        <ol>{scheme.steps?.map((x, i) => <li key={i}>{x}</li>)}</ol>
      </section>

      <div className="actions">
        <a className="btn" href={scheme.officialLink} target="_blank" rel="noreferrer">{t.officialLink}</a>
        <Link className="btn btn--alt" to="/eligibility">{t.checkMine}</Link>
      </div>
      <p className="updated">{t.lastUpdated}: {date}</p>
    </main>
  );
}