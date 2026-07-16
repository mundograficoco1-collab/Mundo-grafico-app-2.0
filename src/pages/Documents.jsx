import React, { useState, useEffect, useCallback } from "react";
import {
  FolderOpen, FileText, File, Image, FileSpreadsheet, Plus, X,
  ChevronRight, Upload, Star, Search, MoreVertical, Trash2, Download
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

function getFileIcon(type) {
  const map = {
    pdf: { icon: FileText, color: "text-rose-500 bg-rose-500/10" },
    word: { icon: FileText, color: "text-blue-500 bg-blue-500/10" },
    excel: { icon: FileSpreadsheet, color: "text-emerald-500 bg-emerald-500/10" },
    image: { icon: Image, color: "text-amber-500 bg-amber-500/10" },
    folder: { icon: FolderOpen, color: "text-indigo-500 bg-indigo-500/10" },
  };
  return map[type] || { icon: File, color: "text-muted-foreground bg-muted" };
}

export default function Documents() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  const loadItems = useCallback(async () => {
    try {
      const data = await base44.entities.Document.list("-created_date", 100);
      setItems(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    loadItems();
  }, [loadItems]);

  const visibleItems = items.filter(item => {
    if (search) return item.name.toLowerCase().includes(search.toLowerCase());
    return item.parent_id === currentFolder || (!item.parent_id && !currentFolder);
  });

  const openFolder = (folder) => {
    setBreadcrumb(prev => [...prev, folder]);
    setCurrentFolder(folder.id);
  };

  const navigateTo = (index) => {
    if (index === -1) {
      setBreadcrumb([]);
      setCurrentFolder(null);
    } else {
      setBreadcrumb(prev => prev.slice(0, index + 1));
      setCurrentFolder(breadcrumb[index].id);
    }
  };

  const handleCreateFolder = async (name) => {
    await base44.entities.Document.create({
      name, type: "folder", parent_id: currentFolder, owner_name: user?.full_name
    });
    toast({ title: "Carpeta creada" });
    setShowForm(false);
    loadItems();
  };

  const handleUpload = async (file) => {
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const ext = file.name.split(".").pop()?.toLowerCase();
      await base44.entities.Document.create({
        name: file.name, type: "file", file_type: ext, file_url,
        size: file.size, parent_id: currentFolder, owner_name: user?.full_name
      });
      toast({ title: "Archivo subido" });
      loadItems();
    } catch (err) { toast({ title: "Error al subir", variant: "destructive" }); }
  };

  const handleDelete = async (item) => {
    await base44.entities.Document.delete(item.id);
    setItems(prev => prev.filter(i => i.id !== item.id));
    toast({ title: "Eliminado" });
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Documentos</h1>
          <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
            <button onClick={() => navigateTo(-1)} className="hover:text-foreground">Inicio</button>
            {breadcrumb.map((b, i) => (
              <React.Fragment key={b.id}>
                <ChevronRight className="w-3 h-3" />
                <button onClick={() => navigateTo(i)} className={cn("hover:text-foreground", i === breadcrumb.length - 1 && "text-foreground font-medium")}>{b.name}</button>
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 pr-4 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm w-40 sm:w-56" />
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-2.5 rounded-lg bg-muted hover:bg-accent text-sm font-medium cursor-pointer transition-colors">
            <Upload className="w-4 h-4" /> Subir
            <input type="file" className="hidden" onChange={e => e.target.files[0] && handleUpload(e.target.files[0])} />
          </label>
          <button onClick={() => setShowForm("folder")} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Carpeta
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center h-64"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : visibleItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
          <FolderOpen className="w-12 h-12 mb-3 opacity-40" />
          <p className="text-sm">Esta carpeta está vacía</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {visibleItems.map((item) => {
            const { icon: Icon, color } = getFileIcon(item.type === "folder" ? "folder" : item.file_type);
            return (
              <div key={item.id} className="group relative bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all">
                {item.type === "folder" ? (
                  <button onClick={() => openFolder(item)} className="w-full text-center">
                    <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-2", color)}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium truncate">{item.name}</p>
                  </button>
                ) : (
                  <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="block text-center">
                    <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-2", color)}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 uppercase">{item.file_type}</p>
                  </a>
                )}
                <button onClick={() => handleDelete(item)} className="absolute top-2 right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-500/10 hover:text-rose-500 transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showForm === "folder" && (
        <FolderForm onClose={() => setShowForm(false)} onSubmit={handleCreateFolder} />
      )}
    </div>
  );
}

function FolderForm({ onClose, onSubmit }) {
  const [name, setName] = useState("");
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nueva carpeta</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(name); }} className="space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Nombre de la carpeta" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" autoFocus required />
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Crear carpeta</button>
        </form>
      </div>
    </div>
  );
}