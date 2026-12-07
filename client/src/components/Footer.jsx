import { useLang } from "../LangContext.jsx";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div className="container">
        <strong>{t.siteName}</strong> · {t.govt}
        <p>{t.footerNote}</p>
      </div>
    </footer>
  );
}
