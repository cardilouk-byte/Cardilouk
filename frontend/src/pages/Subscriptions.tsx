import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Subscriptions() {
  const [plans, setPlans] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    try {
      const [p, s] = await Promise.all([
        api.get("/subscriptions/plans/"),
        api.get("/subscriptions/subs/"),
      ]);
      setPlans(p.data.results ?? p.data);
      setSubs(s.data.results ?? s.data);
    } catch {
      setErr("Connectez-vous pour voir les abonnements.");
    }
  }

  useEffect(() => { load(); }, []);

  async function subscribe(planId: number) {
    setMsg("");
    setErr("");
    try {
      await api.post("/subscriptions/subs/subscribe/", { plan_id: planId });
      setMsg("Abonnement activé ✓ (débité du portefeuille)");
      await load();
    } catch {
      setErr("Solde insuffisant ou plan introuvable.");
    }
  }

  const current = subs.find((s) => s.is_active);

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Abonnements vendeur</h1>
      {err && <div className="bg-yellow-500/10 text-yellow-300 p-3 rounded-lg text-sm">{err}</div>}
      {msg && <div className="bg-green-500/10 text-green-300 p-3 rounded-lg text-sm">{msg}</div>}
      {current && (
        <div className="bg-slate-900 border border-green-700 p-4 rounded-xl text-sm">
          Plan actuel: <b className="text-green-400">{current.plan_name}</b>, actif jusqu'au{" "}
          {new Date(current.ends_at).toLocaleDateString()}
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        {plans.map((p) => (
          <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="text-lg font-bold">{p.name}</div>
            <div className="text-3xl font-black text-violet-400">${p.price}<span className="text-xs text-slate-400">/mois</span></div>
            <p className="text-xs text-slate-400 min-h-[32px]">{p.description}</p>
            <button
              onClick={() => subscribe(p.id)}
              className="w-full py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm font-semibold"
            >
              S'abonner
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
