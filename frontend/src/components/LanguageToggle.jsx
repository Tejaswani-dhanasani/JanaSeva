import { useLang } from "../context/LangContext";

export default function LanguageToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label="Language">
      <button className={lang === "te" ? "on" : ""} onClick={() => setLang("te")}>తెలుగు</button>
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
    </div>
  );
}