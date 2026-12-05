import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function AdminHome() {
  const [stats, setStats] = useState({ pages: 0, products: 0, orders: 0 });
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/cms/pages/"),
      api.get("/marketplace/products/"),
      api.get("/marketplace/orders/"),
    ])
      .then(([p, pr, o]) => {
        setStats({
          pages: (p.data.results ?? p.data).length,
          products: (pr.data.results ?? pr.data).length,
          orders: (o.data.results ?? o.data).length,
        });
      })
      .catch(() => setErr("Impossible de charger les statistiques. Le backend tourne-t-il ?"));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tableau de bord</h1>
      {err && <div className="bg-yellow-500/10 text-yellow-300 p-3 rounded-lg text-sm">{err}</div>}
      <div className="grid grid-cols-3 gap-4">
        {[
          ["Pages", stats.pages],
          ["Produits", stats.products],
          ["Commandes", stats.orders],
        ].map(([label, value]) => (
          <div key={label as string} className="bg-slate-900 rounded-xl p-6 border border-slate-800">
            <div className="text-3xl font-black text-violet-400">{value}</div>
            <div className="text-sm text-slate-400">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
