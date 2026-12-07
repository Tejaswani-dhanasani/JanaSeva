import { createContext, useContext, useEffect, useState } from "react";
import labels from "./labels.js";

const LangContext = createContext();

export function LangProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => setLang((l) => (l === "en" ? "te" : "en"));
  const t = labels[lang];

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

// Usage in any component: const { t, lang } = useLang();
export const useLang = () => useContext(LangContext);
