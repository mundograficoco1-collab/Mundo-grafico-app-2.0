import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, BookOpen, Search, FileText, GraduationCap, Shield, ClipboardList, FileQuestion, ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import ReactMarkdown from "react-markdown";

const categories = {
  process: { label: "Procesos", icon: ClipboardList, color: "text-blue-500 bg-blue-500/10" },
  onboarding: { label: "Bienvenida", icon: BookOpen, color: "text-emerald-500 bg-emerald-500/10" },
  training: { label: "Capacitaciones", icon: GraduationCap, color: "text-amber-500 bg-amber-500/10" },
  documentation: { label: "Documentación", icon: FileText, color: "text-violet-500 bg-violet-500/10" },
  policies: { label: "Políticas", icon: Shield, color: "text-rose-500 bg-rose-500/10" },
  procedures: { label: "Procedimientos", icon: FileQuestion, color: "text-cyan-500 bg-cyan-500/10" },
};

export default function Wiki() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPage, setSelectedPage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  const load = useCallback(async () => {
    try {
      const data = await base44.entities.WikiPage.list("-created_date", 100);
      setPages(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    load();
  }, [load]);

  const handleCreate = async (data) => {
    await base44.entities.WikiPage.create({ ...data, author_name: user?.full_name });
    toast({ title: "Página creada" });
    setShowForm(false);
    load();
  };

  const filtered = pages.filter(p => {
    if (search) {
      return p.title?.toLowerCase().includes(search.toLowerCase()) || p.content?.toLowerCase().includes(search.toLowerCase());
    }
    if (activeCategory !== "all") return p.category === activeCategory;
    return true;
  });

  if (selectedPage) {
    const cat = categories[selectedPage.category] || categories.documentation;
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={() => setSelectedPage(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver a la Wiki
        </button>
        <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium mb-4", cat.color)}>
          <cat.icon className="w-3.5 h-3.5" /> {cat.label}
        </div>
        <h1 className="text-3xl font-heading font-bold mb-4">{selectedPage.title}</h1>
        <p className="text-sm text-muted-foreground mb-6">Por {selectedPage.author_name || "Anónimo"} · {new Date(selectedPage.created_date).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })}</p>
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown>{selectedPage.content || "Sin contenido"}</ReactMarkdown>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Wiki Empresarial</h1>
          <p className="text-sm text-muted-foreground mt-1">Procesos, manuales y documentación interna</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 pr-4 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm w-40 sm:w-56" />
          </div>
          <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Nueva página
          </button>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setActiveCategory("all")} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors", activeCategory === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent")}>
          Todos
        </button>
        {Object.entries(categories).map(([key, cat]) => (
          <button key={key} onClick={() => setActiveCategory(key)} className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors", activeCategory === key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent")}>
            <cat.icon className="w-3.5 h-3.5" /> {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center h-64"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
          <BookOpen className="w-12 h-12 mb-3 opacity-40" />
          <p className="text-sm">No hay páginas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const cat = categories[p.category] || categories.documentation;
            return (
              <div key={p.id} onClick={() => setSelectedPage(p)} className="bg-card border border-border rounded-xl p-5 cursor-pointer hover:shadow-md transition-all">
                <div className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium mb-3", cat.color)}>
                  <cat.icon className="w-3 h-3" /> {cat.label}
                </div>
                <h3 className="font-medium text-sm leading-snug mb-2">{p.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">{p.content?.replace(/[#*]/g, "").substring(0, 120) || "Sin contenido"}</p>
                <p className="text-[10px] text-muted-foreground mt-3">{p.author_name || "Anónimo"} · {new Date(p.created_date).toLocaleDateString("es", { day: "numeric", month: "short" })}</p>
              </div>
            );
          })}
        </div>
      )}

      {showForm && <WikiForm onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
    </div>
  );
}

function WikiForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({ title: "", content: "", category: "documentation" });
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nueva página</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" autoFocus required />
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm">
            {Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Escribe en Markdown..." rows={8} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm resize-none font-mono" />
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Crear página</button>
        </form>
      </div>
    </div>
  );
}