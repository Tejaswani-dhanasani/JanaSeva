import { Link } from "react-router-dom";
import { Search, ClipboardCheck } from "lucide-react";
import { useLang } from "../LangContext.jsx";
import Dashboard from "../components/Dashboard.jsx";
import CategoryCards from "../components/CategoryCards.jsx";

export default function Home() {
  const { t } = useLang();
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>{t.welcome}</h1>
          <p>{t.subtitle}</p>
          <div className="hero-actions">
            <Link to="/schemes" className="btn btn-primary">
              <Search size={22} /> {t.browseSchemes}
            </Link>
            <Link to="/eligibility" className="btn btn-light">
              <ClipboardCheck size={22} /> {t.checkEligibility}
            </Link>
          </div>
        </div>
      </section>

      <div className="container">
        <Dashboard />
        <CategoryCards />
      </div>
    </>
  );
}
