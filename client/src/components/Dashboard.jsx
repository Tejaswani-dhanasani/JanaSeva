import { useEffect, useState } from "react";
import { FileText, LayoutGrid, MessageCircleQuestion } from "lucide-react";
import { useLang } from "../LangContext.jsx";

export default function Dashboard() {
  const { t } = useLang();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => {
        if (!r.ok) throw new Error("bad response");
        return r.json();
      })
      .then(setStats)
      .catch(() => setError(true));
  }, []);

  const cards = [
    { icon: <FileText size={40} />, label: t.totalSchemes, value: stats?.totalSchemes },
    { icon: <LayoutGrid size={40} />, label: t.totalCategories, value: stats?.totalCategories },
    { icon: <MessageCircleQuestion size={40} />, label: t.questionsAnswered, value: stats?.questionsAnswered },
  ];

  return (
    <section className="section">
      <h2 className="section-title">{t.dashboardTitle}</h2>
      <div className="stats-grid">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-value">{c.value ?? "—"}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>
      {error && <p className="error">{t.loadError}</p>}
    </section>
  );
}
