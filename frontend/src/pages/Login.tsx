import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/client";

export default function Login() {
  const nav = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await login(username, password);
      nav("/admin");
    } catch {
      setErr("Identifiants invalides");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={submit} className="w-80 space-y-3 bg-slate-900 p-6 rounded-xl border border-slate-800">
        <h1 className="text-xl font-black text-violet-400">OPENMARKET</h1>
        {err && <div className="bg-red-500/10 text-red-300 p-2 rounded text-sm">{err}</div>}
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Utilisateur" className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm" />
        <button disabled={busy} className="w-full py-2 bg-violet-600 hover:bg-violet-700 rounded-lg font-semibold disabled:opacity-50">
          {busy ? "…" : "Se connecter"}
        </button>
      </form>
    </div>
  );
}
