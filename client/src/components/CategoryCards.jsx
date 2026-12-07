import { Link } from "react-router-dom";
import { Wheat, GraduationCap, HeartPulse, Home, Baby, Briefcase, HandCoins, Store } from "lucide-react";
import { useLang } from "../LangContext.jsx";

// The key values must match the `category` field in the seed data exactly.
const categories = [
  { key: "Agriculture", icon: <Wheat size={44} /> },
  { key: "Education", icon: <GraduationCap size={44} /> },
  { key: "Health", icon: <HeartPulse size={44} /> },
  { key: "Housing", icon: <Home size={44} /> },
  { key: "Women & Child", icon: <Baby size={44} /> },
  { key: "Employment", icon: <Briefcase size={44} /> },
  { key: "Pensions", icon: <HandCoins size={44} /> },
  { key: "Business", icon: <Store size={44} /> },
];

export default function CategoryCards() {
  const { t } = useLang();
  return (
    <section className="section">
      <h2 className="section-title">{t.categoriesTitle}</h2>
      <div className="cat-grid">
        {categories.map((c) => (
          <Link
            key={c.key}
            to={`/schemes?category=${encodeURIComponent(c.key)}`}
            className="cat-card"
          >
            <div className="cat-icon">{c.icon}</div>
            <div className="cat-name">{t.cat[c.key]}</div>
            <div className="cat-link">{t.viewSchemes} →</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
