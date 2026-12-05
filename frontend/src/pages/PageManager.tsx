import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

type Page = {
  id: number;
  title: string;
  slug: string;
  is_published: boolean;
  is_home: boolean;
};

export default function PageManager() {
  const [pages, setPages] = useState<Page[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function load() {
    const { data } = await api.get("/cms/pages/");
    setPages(data.results ?? data);
  }

  useEffect(() => {
    load().catch(() => setErr("Impossible de charger les pages"));
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !slug) return;
    setBusy(true);
    setErr("");
    try {
      await api.post("/cms/pages/", {
        title,
        slug: slug.startsWith("/") ? slug : `/${slug}`,
        is_published: false,
        is_home: false,
      });
      setTitle("");
      setSlug("");
      await load();
    } catch {
      setErr("Échec de création (slug déjà utilisé ?)");
    } finally {
      setBusy(false);
    }
  }

  async function togglePublish(p: Page) {
    await api.patch(`/cms/pages/${encodeURIComponent(p.slug)}/`, {
      is_published: !p.is_published,
    });
    await load();
  }

  async function remove(p: Page) {
    if (!confirm(`Supprimer la page "${p.title}" ?`)) return;
    await api.delete(`/cms/pages/${encodeURIComponent(p.slug)}/`);
    await load();
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold">Gestion des pages</h1>

      {err && <div className="bg-red-500/10 text-red-300 p-3 rounded-lg text-sm">{err}</div>}

      <form onSubmit={create} className="flex gap-2 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre (ex: À propos)"
          className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
        />
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="slug (ex: /a-propos)"
          className="w-48 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
        />
        <button
          disabled={busy}
          className="px-4 py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm font-semibold disabled:opacity-50"
        >
          {busy ? "…" : "Créer"}
        </button>
      </form>

      <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
        {pages.length === 0 && <p className="p-4 text-slate-400 text-sm">Aucune page.</p>}
        {pages.map((p) => (
          <div key={p.id} className="p-4 flex items-center gap-3">
            <div className="flex-1">
              <div className="font-semibold">
                {p.title} {p.is_home && <span className="text-xs text-violet-400">(accueil)</span>}
              </div>
              <div className="text-xs text-slate-400">{p.slug}</div>
            </div>
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                p.is_published ? "bg-green-500/20 text-green-300" : "bg-slate-700 text-slate-300"
              }`}
            >
              {p.is_published ? "Publié" : "Brouillon"}
            </span>
            <Link
              to={`/admin/pages/${encodeURIComponent(p.slug)}`}
              className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg"
            >
              Éditer
            </Link>
            <button
              onClick={() => togglePublish(p)}
              className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg"
            >
              {p.is_published ? "Dépublier" : "Publier"}
            </button>
            <button
              onClick={() => remove(p)}
              className="text-xs px-3 py-1.5 bg-red-600/20 text-red-300 hover:bg-red-600/30 rounded-lg"
            >
              Suppr.
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
