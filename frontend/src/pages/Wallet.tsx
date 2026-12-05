import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Wallet() {
  const [balance, setBalance] = useState<string>("0");
  const [txns, setTxns] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [amount, setAmount] = useState("10");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    try {
      const [w, t, p] = await Promise.all([
        api.get("/wallets/wallet/"),
        api.get("/wallets/transactions/"),
        api.get("/wallets/payouts/"),
      ]);
      setBalance(w.data.balance);
      setTxns(t.data.results ?? t.data);
      setPayouts((p.data.results ?? p.data).filter((x: any) => x.status === "pending"));
    } catch {
      setErr("Connectez-vous pour voir votre portefeuille.");
    }
  }

  useEffect(() => { load(); }, []);

  async function requestPayout(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      await api.post("/wallets/payouts/", { amount });
      setMsg("Demande de retrait envoyée ✓");
      await load();
    } catch {
      setErr("Échec de la demande");
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Portefeuille</h1>
      {err && <div className="bg-yellow-500/10 text-yellow-300 p-3 rounded-lg text-sm">{err}</div>}
      {msg && <div className="bg-green-500/10 text-green-300 p-3 rounded-lg text-sm">{msg}</div>}

      <div className="bg-gradient-to-r from-violet-600 to-cyan-600 rounded-xl p-6">
        <div className="text-sm opacity-80">Solde disponible</div>
        <div className="text-4xl font-black">${balance}</div>
      </div>

      <form onSubmit={requestPayout} className="flex gap-2 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <span className="text-sm text-slate-400 self-center">Demander un retrait:</span>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-28 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
        />
        <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm font-semibold">
          Demander
        </button>
        {payouts.length > 0 && (
          <span className="text-xs text-yellow-300 self-center">
            {payouts.length} demande(s) en attente
          </span>
        )}
      </form>

      <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
        {txns.length === 0 && <p className="p-4 text-slate-400 text-sm">Aucune transaction.</p>}
        {txns.map((t) => (
          <div key={t.id} className="p-4 flex items-center gap-3 text-sm">
            <span className="flex-1">{t.note || t.kind}</span>
            <span className="text-xs px-2 py-1 rounded-full bg-slate-800">{t.kind}</span>
            <span className={Number(t.amount) >= 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
              {Number(t.amount) >= 0 ? "+" : ""}${t.amount}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
