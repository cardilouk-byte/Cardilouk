import { useEffect, useState } from "react";
import { api } from "../api/client";

type Rule = {
  id?: number;
  product_type: string;
  rate: string;
  active: boolean;
};

const LABELS: Record<string, string> = {
  digital: "Produits digitaux",
  physical: "Produits physiques",
  service: "Services freelance",
  course: "Cours en ligne",
};

export default function Commissions() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [amount, setAmount] = useState(100);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data } = await api.get("/commissions/rules/");
    setRules(data.results ?? data);
  }

  useEffect(() => { load(); }, []);

  async function update(r: Rule, newRate: string) {
    if (r.id) {
      await api.patch(`/commissions/rules/${r.id}/`, { rate: newRate });
    } else {
      await api.post("/commissions/rules/", { ...r, rate: newRate });
    }
    setMsg("Taux mis à jour");
    await load();
  }

  const calcRate = (type: string) => {
    const r = rules.find((x) => x.product_type === type);
    return r ? parseFloat(r.rate) : 0.08;
  };

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Commissions</h1>
      {msg && <div className="bg-violet-600/20 text-violet-300 p-3 rounded-lg text-sm">{msg}</div>}

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
        <h2 className="text-sm font-semibold text-slate-400">Taux par catégorie</h2>
        {["digital", "physical", "service", "course"].map((type) => {
          const r = rules.find((x) => x.product_type === type) ?? { product_type: type, rate: "0.08", active: true };
          const pct = (parseFloat(r.rate) * 100).toFixed(1);
          return (
            <div key={type} className="flex items-center gap-3">
              <span className="flex-1 text-sm">{LABELS[type]}</span>
              <input
                type="number"
                step="0.1"
                value={pct}
                onChange={(e) => update(r, (Number(e.target.value) / 100).toFixed(4))}
                className="w-24 p-2 rounded bg-slate-800 border border-slate-700 text-sm text-right"
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
        <h2 className="text-sm font-semibold text-slate-400">Calculateur</h2>
        <label className="block">
          <span className="text-xs text-slate-400">Montant de la vente ($)</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-700"
          />
        </label>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {["digital", "physical", "service", "course"].map((type) => {
            const rate = calcRate(type);
            const commission = amount * rate;
            return (
              <div key={type} className="bg-slate-800/50 p-3 rounded-lg">
                <div className="text-xs text-slate-400">{LABELS[type]} ({(rate * 100).toFixed(1)}%)</div>
                <div className="text-lg font-bold">${commission.toFixed(2)}</div>
                <div className="text-xs text-slate-500">vendeur: ${(amount - commission).toFixed(2)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
