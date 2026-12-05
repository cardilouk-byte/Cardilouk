import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

type Section = { id: number; type: string; order: number; config: Record<string, any>; visible: boolean };
type Page = { title: string; slug: string; sections: Section[] };
type Config = { theme: any; pages: Page[] };

export default function PublicSite() {
  const [cfg, setCfg] = useState<Config | null>(null);

  useEffect(() => {
    api.get("/builder/public-config/").then(({ data }) => setCfg(data));
  }, []);

  if (!cfg) return <p className="p-8 text-slate-400">Chargement…</p>;

  const t = cfg.theme;
  const themeStyle = t
    ? { background: t.background_color, color: t.text_color, fontFamily: t.font_family }
    : {};

  return (
    <div className="min-h-screen" style={themeStyle}>
      <header className="p-6 flex items-center gap-4" style={{ borderBottom: `1px solid ${t?.primary_color ?? "#7c3aed"}44` }}>
        <span className="text-xl font-black" style={{ color: t?.primary_color }}>OpenMarket</span>
        <nav className="flex gap-3 text-sm flex-1">
          {cfg.pages.map((p) => (
            <a key={p.slug} href={p.slug} className="opacity-80 hover:opacity-100">{p.title}</a>
          ))}
        </nav>
        <Link to="/login" className="text-sm px-3 py-1.5 rounded-lg text-white" style={{ background: t?.primary_color }}>
          Admin
        </Link>
      </header>
      {cfg.pages.map((page) => (
        <main key={page.slug}>
          {page.sections.filter((s) => s.visible).map((s) => (
            <SectionBlock key={s.id} section={s} primary={t?.primary_color ?? "#7c3aed"} />
          ))}
        </main>
      ))}
    </div>
  );
}

function SectionBlock({ section, primary }: { section: Section; primary: string }) {
  const c = section.config ?? {};
  if (section.type === "hero") {
    return (
      <section className="py-20 px-8 text-center">
        <h1 className="text-4xl font-black mb-3" style={{ color: primary }}>{c.title}</h1>
        <p className="opacity-80">{c.subtitle}</p>
      </section>
    );
  }
  if (section.type === "stats") {
    return (
      <section className="py-10 px-8 flex justify-center gap-12">
        {Object.entries(c).map(([k, v]) => (
          <div key={k} className="text-center">
            <div className="text-3xl font-black">{String(v)}</div>
            <div className="text-xs uppercase opacity-60">{k}</div>
          </div>
        ))}
      </section>
    );
  }
  if (section.type === "products") {
    return <ProductsSection limit={Number(c.limit) || 6} />;
  }
  return <section className="py-10 px-8 opacity-60 text-sm">[Section {section.type}]</section>;
}

function ProductsSection({ limit }: { limit: number }) {
  const [products, setProducts] = useState<any[]>([]);
  useEffect(() => {
    api.get("/marketplace/products/").then(({ data }) => setProducts((data.results ?? data).slice(0, limit)));
  }, [limit]);

  return (
    <section className="py-10 px-8">
      <h2 className="text-2xl font-bold mb-6">Produits</h2>
      <div className="grid grid-cols-3 gap-4 max-w-5xl mx-auto">
        {products.map((p) => (
          <div key={p.id} className="p-4 rounded-xl border border-slate-300/30 bg-white/5">
            <div className="font-semibold">{p.title}</div>
            <div className="text-xs opacity-60">{p.type}</div>
            <div className="mt-2 font-bold">{p.price} $</div>
          </div>
        ))}
      </div>
    </section>
  );
}
