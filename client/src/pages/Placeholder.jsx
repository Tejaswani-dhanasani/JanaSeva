import { useLang } from "../LangContext.jsx";

export default function Placeholder() {
  const { t } = useLang();
  return (
    <div className="container">
      <p className="placeholder">{t.comingSoon}</p>
    </div>
  );
}
