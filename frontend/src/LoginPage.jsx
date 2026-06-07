import { useState } from "react";
import { FlaskConical, KeyRound, User, Eye, EyeOff } from "lucide-react";
import { api, saveToken } from "./api.js";

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show,     setShow]     = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await api.login(username, password);
      saveToken(token);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#06182B] to-[#0A2240]" style={{ fontFamily: "Cairo, sans-serif" }}>
      <style>{`*{font-family:'Cairo',sans-serif;box-sizing:border-box}body{margin:0}`}</style>
      <div className="w-full max-w-sm mx-4">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 grid place-items-center mb-4 shadow-xl">
            <FlaskConical size={32} className="text-white" />
          </div>
          <h1 className="text-white text-2xl font-black">نظام عمليات المختبر</h1>
          <p className="text-cyan-300/70 text-sm mt-1">مجمع الأمل الطبي</p>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="bg-white rounded-2xl p-7 shadow-2xl">
          <h2 className="text-slate-800 font-black text-lg mb-5 text-center">تسجيل الدخول</h2>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm mb-4 font-bold">
              {error}
            </div>
          )}

          <label className="block text-xs font-bold text-slate-600 mb-1">اسم المستخدم</label>
          <div className="relative mb-4">
            <User size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="أدخل اسم المستخدم"
              autoComplete="username"
              className="w-full border border-slate-200 rounded-xl py-2.5 pr-10 pl-4 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 transition"
              style={{ fontFamily: "Cairo" }}
            />
          </div>

          <label className="block text-xs font-bold text-slate-600 mb-1">كلمة المرور</label>
          <div className="relative mb-6">
            <KeyRound size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="أدخل كلمة المرور"
              autoComplete="current-password"
              className="w-full border border-slate-200 rounded-xl py-2.5 pr-10 pl-10 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 transition"
              style={{ fontFamily: "Cairo" }}
            />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || !username || !password}
            style={{ opacity: loading || !username || !password ? 0.6 : 1 }}
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-black py-3 rounded-xl transition text-sm"
          >
            {loading ? "جارٍ التحقق…" : "دخول"}
          </button>

          <p className="text-center text-xs text-slate-400 mt-4">
            كلمة المرور الافتراضية: <span className="font-bold text-slate-600">pass1234</span>
          </p>
        </form>
      </div>
    </div>
  );
}
