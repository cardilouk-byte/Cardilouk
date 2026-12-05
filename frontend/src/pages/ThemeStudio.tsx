import { useEffect, useState } from "react";
import { api } from "../api/client";

type Theme = {
  id?: number;
  name: string;
  primary_color: string;
  secondary_color: string;
  background_color: string;
  text_color: string;
  font_family: string;
  is_active: boolean;
};

const DEFAULT: Theme = {
  name: "Mon thème",
  primary_color: "#7c3aed",
  secondary_color: "#06b6d4",
  background_color: "#ffffff",
  text_color: "#111827",
  font_family: "Inter",
  is_active: true,
};

export default function ThemeStudio() {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [draft, setDraft] = useState<Theme>(DEFAULT);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data } = await api.get("/cms/themes/");
    const list = data.results ?? data;
    setThemes(list);
    const active = list.find((t: Theme) => t.is_active);
    if (active) setDraft(active);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    setMsg("");
    try {
      if (draft.id) {
        await api.patch(`/cms/themes/${draft.id}/`, draft);
      } else {
        await api.post("/cms/themes/", draft);
      }
      setMsg("Enregistré ✓");
      await load();
    } catch {
      setMsg("Erreur d'enregistrement");
    }
  }

  async function activate(t: Theme) {
    await api.patch(`/cms/themes/${t.id}/`, { is_active: true });
    await load();
  }

  function set<K extends keyof Theme>(k: K, v: Theme[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  return (
    <div className="max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold">Theme Studio</h1>
      {msg && <div className="bg-violet-600/20 text-violet-300 p-3 rounded-lg text-sm">{msg}</div>}

      <div className="grid grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
          <Field label="Nom" value={draft.name} onChange={(v) => set("name", v)} />
          <ColorField label="Couleur primaire" value={draft.primary_color} onChange={(v) => set("primary_color", v)} />
          <ColorField label="Couleur secondaire" value={draft.secondary_color} onChange={(v) => set("secondary_color", v)} />
          <ColorField label="Fond" value={draft.background_color} onChange={(v) => set("background_color", v)} />
          <ColorField label="Texte" value={draft.text_color} onChange={(v) => set("text_color", v)} />
          <Field label="Police" value={draft.font_family} onChange={(v) => set("font_family", v)} />
          <button
            onClick={save}
            className="w-full py-2 bg-violet-600 hover:bg-violet-700 rounded-lg font-semibold"
          >
            Enregistrer le thème
          </button>

          <div className="pt-4 border-t border-slate-800">
            <h2 className="text-sm font-semibold mb-2 text-slate-400">Thèmes existants</h2>
            {themes.map((t) => (
              <div key={t.id} className="flex items-center gap-2 py-1">
                <span className="flex-1 text-sm">{t.name}</span>
                {t.is_active ? (
                  <span className="text-xs text-green-400">actif</span>
                ) : (
                  <button
                    onClick={() => activate(t)}
                    className="text-xs px-2 py-1 bg-slate-800 rounded"
                  >
                    Activer
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Live preview */}
        <div
          className="rounded-xl p-6 border"
          style={{
            background: draft.background_color,
            color: draft.text_color,
            fontFamily: draft.font_family,
            borderColor: draft.primary_color + "55",
          }}
        >
          <div className="text-xs opacity-50 mb-4">APERÇU EN TEMPS RÉEL</div>
          <h2 className="text-3xl font-black mb-2" style={{ color: draft.primary_color }}>
            {draft.name}
          </h2>
          <p className="mb-4 opacity-80">
            Voici un exemple de texte avec les couleurs sélectionnées.
          </p>
          <div className="flex gap-2">
            <button
              className="px-4 py-2 rounded-lg text-white font-semibold"
              style={{ background: draft.primary_color }}
            >
              Bouton primaire
            </button>
            <button
              className="px-4 py-2 rounded-lg text-white font-semibold"
              style={{ background: draft.secondary_color }}
            >
              Secondaire
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-xs text-slate-400">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-700"
      />
    </label>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-xs text-slate-400">{label}</span>
      <div className="flex gap-2 mt-1">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-10 rounded bg-slate-800 border border-slate-700"
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 font-mono text-sm"
        />
      </div>
    </label>
  );
}
