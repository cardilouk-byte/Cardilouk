import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Payouts() {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/wallets/payouts/");
      setPayouts(data.results ?? data);
    } catch {
      setErr("Réservé aux administrateurs.");
    }
  }

  useEffect(() => { load(); }, []);

  async function act(p: any, action: "approve" | "reject") {
    setMsg("");
    setErr("");
    try {
      await api.post(`/wallets/payouts/${p.id}/${action}/`);
      setMsg(`Demande #${p.id} ${action === "approve" ? "payée" : "refusée"} ✓`);
      await load();
    } catch (e: any) {
      setErr(e?.response?.data?.detail ?? "Échec de l'opération");
    }
  }

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Retraits (admin)</h1>
      {err && <div className="bg-yellow-500/10 text-yellow-300 p-3 rounded-lg text-sm">{err}</div>}
      {msg && <div className="bg-green-500/10 text-green-300 p-3 rounded-lg text-sm">{msg}</div>}
      <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
        {payouts.length === 0 && <p className="p-4 text-slate-400 text-sm">Aucune demande.</p>}
        {payouts.map((p) => (
          <div key={p.id} className="p-4 flex items-center gap-3 text-sm">
            <div className="flex-1">
              {p.username ?? `user ${p.user}`} — <b>${p.amount}</b>
              <div className="text-xs text-slate-500">{new Date(p.created_at).toLocaleString()}</div>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${
              p.status === "paid" ? "bg-green-500/20 text-green-300"
              : p.status === "rejected" ? "bg-red-500/20 text-red-300"
              : "bg-yellow-500/20 text-yellow-300"
            }`}>{p.status}</span>
            {p.status === "pending" && (
              <>
                <button onClick={() => act(p, "approve")} className="text-xs px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded-lg">
                  Payer
                </button>
                <button onClick={() => act(p, "reject")} className="text-xs px-3 py-1.5 bg-red-600/20 text-red-300 rounded-lg">
                  Refuser
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
