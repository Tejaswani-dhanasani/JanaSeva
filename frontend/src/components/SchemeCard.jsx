import { Link } from "react-router-dom";
import { categoryByName } from "../data/categories";
import { L } from "../data/schemeLabels";

export default function SchemeCard({ scheme, lang }) {
  const t = L[lang];
  const cat = categoryByName(scheme.category);
  return (
    <article className="scheme-card">
      <div className="scheme-card__icon" aria-hidden="true">{cat?.icon || "📄"}</div>
      <div>
        <span className="scheme-card__cat">{lang === "te" ? cat?.te : scheme.category}</span>
        <h3>{scheme.name}</h3>
        <p className="scheme-card__benefit"><strong>{t.benefit}:</strong> {scheme.benefit}</p>
        <Link className="btn" to={`/schemes/${scheme._id}`}>{t.viewDetails}</Link>
      </div>
    </article>
  );
}