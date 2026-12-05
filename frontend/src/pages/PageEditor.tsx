import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { api } from "../api/client";

type Section = {
  id?: number;
  type: string;
  order: number;
  config: Record<string, any>;
  visible: boolean;
};

type Page = {
  id: number;
  title: string;
  slug: string;
  is_published: boolean;
  sections: Section[];
};

const SECTION_TYPES = [
  { type: "hero", label: "Hero", defaults: { title: "Titre principal", subtitle: "Sous-titre" } },
  { type: "stats", label: "Statistiques", defaults: { sellers: 10, products: 20, orders: 50 } },
  { type: "products", label: "Produits", defaults: { limit: 6 } },
  { type: "testimonials", label: "Témoignages", defaults: { limit: 3 } },
  { type: "pricing", label: "Tarifs", defaults: { plans: "" } },
];

export default function PageEditor() {
  const { slug } = useParams();
  const nav = useNavigate();
  const [page, setPage] = useState<Page | null>(null);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  async function load() {
    const { data } = await api.get(`/cms/pages/${encodeURIComponent(slug!)}/`);
    setPage(data);
  }

  useEffect(() => {
    load().catch(() => nav("/admin/pages"));
  }, [slug]);

  async function addSection(type: string) {
    if (!page) return;
    const preset = SECTION_TYPES.find((s) => s.type === type)!;
    const { data } = await api.post("/cms/sections/", {
      page: page.id,
      type,
      order: page.sections.length,
      config: { ...preset.defaults },
      visible: true,
    });
    await load();
    setSelected(data.id);
  }

  async function updateSection(s: Section) {
    if (!s.id) return;
    await api.patch(`/cms/sections/${s.id}/`, {
      config: s.config,
      visible: s.visible,
      order: s.order,
    });
    await load();
  }

  async function removeSection(id: number) {
    if (!confirm("Supprimer cette section ?")) return;
    await api.delete(`/cms/sections/${id}/`);
    setSelected(null);
    await load();
  }

  async function persistOrder(arr: Section[]) {
    await Promise.all(arr.map((s, i) => api.patch(`/cms/sections/${s.id}/`, { order: i })));
    await load();
  }

  function handleDragEnd(e: DragEndEvent) {
    if (!page || !page.sections) return;
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = page.sections.findIndex((s) => s.id === active.id);
    const newIndex = page.sections.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(page.sections, oldIndex, newIndex);
    setPage({ ...page, sections: reordered });
    persistOrder(reordered);
  }

  async function publish() {
    if (!page) return;
    setSaving(true);
    await api.patch(`/cms/pages/${encodeURIComponent(page.slug)}/`, { is_published: true });
    setSaving(false);
    await load();
  }

  if (!page) return <p className="text-slate-400">Chargement…</p>;

  const sel = page.sections.find((s) => s.id === selected);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold flex-1">Éditeur : {page.title}</h1>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            page.is_published ? "bg-green-500/20 text-green-300" : "bg-slate-700"
          }`}
        >
          {page.is_published ? "Publié" : "Brouillon"}
        </span>
        <button
          onClick={publish}
          disabled={saving || page.is_published}
          className="px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-semibold disabled:opacity-40"
        >
          {saving ? "…" : "Publier"}
        </button>
      </div>

      <div className="grid grid-cols-[200px_1fr_320px] gap-4">
        {/* Left: element palette */}
        <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 space-y-2">
          <h2 className="text-sm font-semibold text-slate-300 mb-2">Ajouter une section</h2>
          {SECTION_TYPES.map((s) => (
            <button
              key={s.type}
              onClick={() => addSection(s.type)}
              className="w-full text-left text-sm px-3 py-2 bg-slate-800 hover:bg-violet-600 rounded-lg"
            >
              + {s.label}
            </button>
          ))}
        </div>

        {/* Center: live preview with drag & drop */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="bg-white text-slate-900 rounded-xl p-6 space-y-4 min-h-[400px]">
            <div className="text-xs text-slate-500 uppercase">Aperçu (glissez-déposez pour réordonner)</div>
            {page.sections.length === 0 && (
              <p className="text-slate-400">Ajoutez une section depuis la gauche.</p>
            )}
            <SortableContext items={page.sections.map((s) => s.id!)} strategy={verticalListSortingStrategy}>
              {page.sections.map((s) => (
                <SortableSection
                  key={s.id}
                  section={s}
                  selected={selected === s.id}
                  onSelect={() => setSelected(s.id ?? null)}
                  onRemove={() => s.id && removeSection(s.id)}
                />
              ))}
            </SortableContext>
          </div>
        </DndContext>

        {/* Right: config panel */}
        <div className="bg-slate-900 rounded-xl p-3 border border-slate-800">
          <h2 className="text-sm font-semibold text-slate-300 mb-2">
            {sel ? `Configurer : ${sel.type}` : "Sélectionnez une section"}
          </h2>
          {sel && <SectionConfig section={sel} onChange={updateSection} />}
        </div>
      </div>
    </div>
  );
}

function SortableSection({
  section,
  selected,
  onSelect,
  onRemove,
}: {
  section: Section;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id! });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={onSelect}
      className={`p-4 rounded-lg border-2 cursor-pointer ${
        selected ? "border-violet-500" : "border-transparent hover:border-slate-300"
      } ${!section.visible ? "opacity-30" : ""} ${isDragging ? "shadow-lg bg-slate-50" : ""}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <SectionPreview section={section} />
        </div>
        <div className="flex items-center gap-2 ml-3">
          <button
            {...attributes}
            {...listeners}
            className="text-slate-500 hover:text-slate-800 cursor-grab px-1 text-lg"
            title="Glisser pour réordonner"
          >
            ⠿
          </button>
          <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="text-xs px-2 bg-red-200 text-red-800 rounded">
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionPreview({ section }: { section: Section }) {
  if (section.type === "hero") {
    return (
      <>
        <h2 className="text-2xl font-bold">{section.config.title}</h2>
        <p className="text-slate-600">{section.config.subtitle}</p>
      </>
    );
  }
  if (section.type === "stats") {
    return (
      <div className="flex gap-6">
        {Object.entries(section.config).map(([k, v]) => (
          <div key={k}>
            <div className="text-xl font-bold">{String(v)}</div>
            <div className="text-xs text-slate-500">{k}</div>
          </div>
        ))}
      </div>
    );
  }
  if (section.type === "products") {
    return <div className="text-sm text-slate-500">🛒 Grille de {String(section.config.limit)} produits</div>;
  }
  if (section.type === "testimonials") {
    return <div className="text-sm text-slate-500">💬 {String(section.config.limit)} témoignages</div>;
  }
  if (section.type === "pricing") {
    return <div className="text-sm text-slate-500">💰 Plans tarifaires</div>;
  }
  return <div className="text-sm text-slate-500">[Section {section.type}]</div>;
}

function SectionConfig({ section, onChange }: { section: Section; onChange: (s: Section) => void }) {
  const [draft, setDraft] = useState(section.config);

  useEffect(() => setDraft(section.config), [section.id]);

  function update(key: string, value: any) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    onChange({ ...section, config: next });
  }

  return (
    <div className="space-y-3 text-sm">
      {Object.entries(draft).map(([k, v]) => (
        <label key={k} className="block">
          <span className="text-slate-400 text-xs capitalize">{k}</span>
          {typeof v === "number" ? (
            <input
              type="number"
              value={v}
              onChange={(e) => update(k, Number(e.target.value))}
              className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-700"
            />
          ) : (
            <input
              value={String(v)}
              onChange={(e) => update(k, e.target.value)}
              className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-700"
            />
          )}
        </label>
      ))}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={section.visible}
          onChange={(e) => onChange({ ...section, visible: e.target.checked })}
        />
        <span className="text-slate-300">Section visible</span>
      </label>
    </div>
  );
}
