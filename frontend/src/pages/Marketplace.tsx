import { useEffect, useState } from "react";
import { api } from "../api/client";

type Product = {
  id: number;
  title: string;
  price: string;
  type: string;
  seller_name?: string;
  is_active: boolean;
};

type Order = {
  id: number;
  product_title: string;
  amount: string;
  commission: string;
  seller_earnings: string;
  status: string;
};

export default function Marketplace() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("10");
  const [type, setType] = useState("digital");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const [p, o] = await Promise.all([
        api.get("/marketplace/products/"),
        api.get("/marketplace/orders/"),
      ]);
      setProducts(p.data.results ?? p.data);
      setOrders(o.data.results ?? o.data);
    } catch {
      setErr("Impossible de charger. Le backend tourne-t-il ?");
    }
  }

  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/marketplace/products/", { title, price, type, description: "" });
    setTitle("");
    await load();
  }

  async function remove(p: Product) {
    if (!confirm(`Supprimer "${p.title}" ?`)) return;
    await api.delete(`/marketplace/products/${p.id}/`);
    await load();
  }

  async function pay(o: Order) {
    setMsg("");
    setErr("");
    try {
      const { data } = await api.post("/payments/intents/", { order_id: o.id, provider: "moncash" });
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
        return;
      }
      // dev: simulate the provider callback
      await api.post(`/payments/${data.id}/simulate/`);
      setMsg(`Commande #${o.id} payée ✓ (simulation dev)`);
      await load();
    } catch {
      setErr("Échec du paiement");
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Marketplace</h1>
      {err && <div className="bg-yellow-500/10 text-yellow-300 p-3 rounded-lg text-sm">{err}</div>}
      {msg && <div className="bg-green-500/10 text-green-300 p-3 rounded-lg text-sm">{msg}</div>}

      <form onSubmit={create} className="flex gap-2 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre du produit"
          className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
        />
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-24 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="p-2 rounded bg-slate-800 border border-slate-700 text-sm"
        >
          <option value="digital">Digital</option>
          <option value="physical">Physique</option>
          <option value="service">Service</option>
          <option value="course">Cours</option>
        </select>
        <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm font-semibold">
          Ajouter
        </button>
      </form>

      <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
        {products.length === 0 && <p className="p-4 text-slate-400 text-sm">Aucun produit.</p>}
        {products.map((p) => (
          <div key={p.id} className="p-4 flex items-center gap-3">
            <div className="flex-1">
              <div className="font-semibold">{p.title}</div>
              <div className="text-xs text-slate-400">
                {p.type} · {p.seller_name ?? "—"}
              </div>
            </div>
            <span className="text-violet-400 font-bold">${p.price}</span>
            <button
              onClick={() => remove(p)}
              className="text-xs px-3 py-1.5 bg-red-600/20 text-red-300 hover:bg-red-600/30 rounded-lg"
            >
              Suppr.
            </button>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold">Commandes</h2>
      <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
        {orders.length === 0 && <p className="p-4 text-slate-400 text-sm">Aucune commande.</p>}
        {orders.map((o) => (
          <div key={o.id} className="p-4 flex items-center gap-3 text-sm">
            <div className="flex-1 font-semibold">#{o.id} {o.product_title}</div>
            <span className="text-slate-400">${o.amount}</span>
            <span className="text-violet-400">commission ${o.commission}</span>
            <span className="text-green-400">vendeur ${o.seller_earnings}</span>
            <span className={`text-xs px-2 py-1 rounded-full ${
              o.status === "paid" ? "bg-green-500/20 text-green-300" : "bg-yellow-500/20 text-yellow-300"
            }`}>{o.status}</span>
            {o.status === "pending" && (
              <button
                onClick={() => pay(o)}
                className="text-xs px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-semibold"
              >
                Payer (MonCash)
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
