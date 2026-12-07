import { Routes, Route, Navigate } from "react-router-dom";
import Schemes from "./pages/Schemes";
import SchemeDetail from "./pages/SchemeDetail";
import EligibilityChecker from "./pages/EligibilityChecker";
import LanguageToggle from "./components/LanguageToggle";

export default function App() {
  return (
    <>
      <LanguageToggle />
      <Routes>
        <Route path="/" element={<Navigate to="/schemes" replace />} />
        <Route path="/schemes" element={<Schemes />} />
        <Route path="/schemes/:id" element={<SchemeDetail />} />
        <Route path="/eligibility" element={<EligibilityChecker />} />
      </Routes>
    </>
  );
}