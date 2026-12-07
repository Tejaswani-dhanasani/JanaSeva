import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Placeholder from "./pages/Placeholder.jsx";
import Auth from "./Auth.jsx";

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth key="login" mode="login" />} />
          <Route path="/register" element={<Auth key="register" mode="register" />} />
          {/* Other members replace these placeholders */}
          <Route path="/schemes" element={<Placeholder />} />
          <Route path="/schemes/:id" element={<Placeholder />} />
          <Route path="/eligibility" element={<Placeholder />} />
          <Route path="/chat" element={<Placeholder />} />
          <Route path="*" element={<Placeholder />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
