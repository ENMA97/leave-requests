import { useState, useEffect } from "react";
import LoginPage from "./LoginPage.jsx";
import { api, hasToken, clearToken } from "./api.js";

// نستورد التطبيق الأصلي ونمرر له الـ props المطلوبة
import LabApp from "./LabApp.jsx";

export default function App() {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // تحقق من الجلسة عند التحميل
  useEffect(() => {
    if (!hasToken()) { setLoading(false); return; }
    api.me()
      .then((u) => setUser(u))
      .catch(() => { clearToken(); })
      .finally(() => setLoading(false));
  }, []);

  const handleLogin  = (u) => setUser(u);
  const handleLogout = () => { clearToken(); setUser(null); };

  if (loading) {
    return (
      <div dir="rtl" style={{ fontFamily: "Cairo, sans-serif" }} className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500 text-lg font-bold">جارٍ التحميل…</div>
      </div>
    );
  }

  if (!user) return <LoginPage onLogin={handleLogin} />;

  return <LabApp currentUser={user} onLogout={handleLogout} />;
}
