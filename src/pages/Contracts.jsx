import React, { useState, useEffect, useCallback } from "react";
import {
  Plus, X, Clock, FileText, Search, Trash2, PenTool, User, Building2, DollarSign
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

const statusConfig = {
  draft: { label: "Borrador", color: "bg-muted text-muted-foreground" },
  active: { label: "Activo", color: "bg-emerald-500/10 text-emerald-600" },
  pending_signature: { label: "Pendiente firma", color: "bg-amber-500/10 text-amber-600" },
  expired: { label: "Vencido", color: "bg-rose-500/10 text-rose-600" },
  terminated: { label: "Terminado", color: "bg-muted text-muted-foreground" },
};

export default function Contracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  const load = useCallback(async () => {
    try {
      const data = await base44.entities.Contract.list("-created_date", 50);
      setContracts(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    load();
  }, [load]);

  const handleCreate = async (data) => {
    await base44.entities.Contract.create({ ...data, responsible_name: user?.full_name });
    toast({ title: "Contrato creado" });
    setShowForm(false);
    load();
  };

  const handleSign = async (c) => {
    await base44.entities.Contract.update(c.id, { signed: true, status: "active" });
    toast({ title: "Contrato firmado" });
    load();
    setSelected(null);
  };

  const handleDelete = async (id) => {
    await base44.entities.Contract.delete(id);
    setContracts(prev => prev.filter(c => c.id !== id));
    setSelected(null);
    toast({ title: "Contrato eliminado" });
  };

  const filtered = contracts.filter(c => !search || c.title?.toLowerCase().includes(search.toLowerCase()) || c.client?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Contratos</h1>
          <p className="text-sm text-muted-foreground mt-1">{contracts.length} contratos registrados</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 pr-4 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm w-40 sm:w-56" />
          </div>
          <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Nuevo
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center h-64"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
          <FileText className="w-12 h-12 mb-3 opacity-40" />
          <p className="text-sm">No hay contratos</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const sc = statusConfig[c.status] || statusConfig.draft;
            const daysLeft = c.expiry_date ? Math.ceil((new Date(c.expiry_date) - new Date()) / (1000 * 60 * 60 * 24)) : null;
            return (
              <div key={c.id} onClick={() => setSelected(c)} className="bg-card border border-border rounded-xl p-5 cursor-pointer hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-indigo-500" />
                  </div>
                  <span className={cn("px-2 py-0.5 rounded-md text-[10px] font-semibold", sc.color)}>{sc.label}</span>
                </div>
                <h3 className="font-medium text-sm leading-snug">{c.title}</h3>
                {c.client && <p className="text-xs text-muted-foreground mt-1">{c.client}</p>}
                {daysLeft !== null && (
                  <div className="flex items-center gap-1 mt-3 text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    <span className={cn(daysLeft < 0 ? "text-rose-500" : daysLeft < 30 ? "text-amber-500" : "text-muted-foreground")}>
                      {daysLeft < 0 ? "Vencido" : `${daysLeft} días restantes`}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showForm && <ContractForm onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
      {selected && <ContractDetail contract={selected} onClose={() => setSelected(null)} onSign={handleSign} onDelete={handleDelete} />}
    </div>
  );
}

function ContractForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({ title: "", company: "", client: "", start_date: "", expiry_date: "", status: "draft", value: "" });
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nuevo contrato</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit({ ...form, value: form.value ? Number(form.value) : undefined }); }} className="space-y-3">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" required />
          <div className="grid grid-cols-2 gap-3">
            <input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Empresa" className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
            <input value={form.client} onChange={e => setForm({ ...form, client: e.target.value })} placeholder="Cliente" className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">Fecha inicio</label>
              <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Vencimiento</label>
              <input type="date" value={form.expiry_date} onChange={e => setForm({ ...form, expiry_date: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm">
              {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <input type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} placeholder="Valor" className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Crear contrato</button>
        </form>
      </div>
    </div>
  );
}

function ContractDetail({ contract, onClose, onSign, onDelete }) {
  const sc = statusConfig[contract.status] || statusConfig.draft;
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className={cn("inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold mb-2", sc.color)}>{sc.label}</span>
            <h2 className="font-heading font-semibold text-lg">{contract.title}</h2>
          </div>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3 text-sm">
          {contract.company && <Info icon={Building2} label="Empresa" value={contract.company} />}
          {contract.client && <Info icon={User} label="Cliente" value={contract.client} />}
          {contract.responsible_name && <Info icon={User} label="Responsable" value={contract.responsible_name} />}
          {contract.start_date && <Info icon={Clock} label="Inicio" value={new Date(contract.start_date).toLocaleDateString("es")} />}
          {contract.expiry_date && <Info icon={Clock} label="Vencimiento" value={new Date(contract.expiry_date).toLocaleDateString("es")} />}
          {contract.value != null && <Info icon={DollarSign} label="Valor" value={`$${contract.value.toLocaleString()}`} />}
          {contract.signed && <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium"><PenTool className="w-4 h-4" /> Contrato firmado electrónicamente</div>}
        </div>
        <div className="flex gap-2 mt-6">
          {!contract.signed && (
            <button onClick={() => onSign(contract)} className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-500 text-white text-sm font-medium hover:opacity-90">
              <PenTool className="w-4 h-4" /> Firmar
            </button>
          )}
          <button onClick={() => onDelete(contract.id)} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-rose-600 hover:bg-rose-500/10 text-sm font-medium">
            <Trash2 className="w-4 h-4" /> Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}