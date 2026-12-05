import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function NotificationCenter() {
  const [items, setItems] = useState<any[]>([]);
  const [err, setErr] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/notifications/");
      setItems(data.results ?? data);
    } catch {
      setErr("Connectez-vous pour voir vos notifications.");
    }
  }

  useEffect(() => { load(); }, []);

  async function markRead(n: any) {
    await api.patch(`/notifications/${n.id}/read/`, {});
    await load();
  }

  async function markAll() {
    await api.post("/notifications/mark-all-read/");
    await load();
  }

  const unread = items.filter((n) => !n.is_read).length;

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold flex-1">
          Notifications {unread > 0 && <span className="text-sm text-violet-400">({unread} non lues)</span>}
        </h1>
        <button onClick={markAll} className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg">
          Tout marquer lu
        </button>
      </div>
      {err && <div className="bg-yellow-500/10 text-yellow-300 p-3 rounded-lg text-sm">{err}</div>}
      <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
        {items.length === 0 && <p className="p-4 text-slate-400 text-sm">Aucune notification.</p>}
        {items.map((n) => (
          <div
            key={n.id}
            className={`p-4 flex items-start gap-3 ${!n.is_read ? "bg-violet-600/5" : ""}`}
          >
            <div className="flex-1">
              <div className="font-semibold text-sm">{n.title}</div>
              <div className="text-xs text-slate-400">{n.body}</div>
              <div className="text-[10px] text-slate-500 mt-1">{new Date(n.created_at).toLocaleString()}</div>
            </div>
            {!n.is_read && (
              <button onClick={() => markRead(n)} className="text-xs px-2 py-1 bg-slate-800 rounded">
                Lu
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
