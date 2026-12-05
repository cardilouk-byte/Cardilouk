import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../api/client";

const MENU: [string, string][] = [
  ["📊 Dashboard", "/admin"],
  ["📄 Pages", "/admin/pages"],
  ["🎨 Theme Studio", "/admin/theme"],
  ["💰 Commissions", "/admin/commissions"],
  ["🛒 Marketplace", "/admin/marketplace"],
  ["💼 Portefeuille", "/admin/wallet"],
  ["✅ Retraits", "/admin/payouts"],
  ["⭐ Abonnements", "/admin/subscriptions"],
  ["🔔 Notifications", "/admin/notifications"],
];

export default function AdminDashboard() {
  const nav = useNavigate();
  const loc = useLocation();

  function handleLogout() {
    logout();
    nav("/login");
  }

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      <aside className="w-64 p-6 border-r border-slate-800 bg-slate-900/60 flex flex-col">
        <h1 className="text-xl font-black mb-8 text-violet-400">OPENMARKET</h1>
        <nav className="space-y-1 flex-1">
          {MENU.map(([label, path]) => {
            const active = loc.pathname === path || (path !== "/admin" && loc.pathname.startsWith(path));
            return (
              <Link
                key={path}
                to={path}
                className={`block px-3 py-2 rounded-lg text-sm transition ${
                  active ? "bg-violet-600 text-white" : "hover:bg-slate-800"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={handleLogout}
          className="mt-4 px-3 py-2 rounded-lg bg-red-600/20 text-red-300 hover:bg-red-600/30 text-sm"
        >
          Déconnexion
        </button>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
