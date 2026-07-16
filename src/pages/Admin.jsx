import React, { useState, useEffect, useCallback } from "react";
import {
  Users, Plus, X, Shield, Building2, Mail, Trash2, Search, Palette, Save, UserCog
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

const tabs = [
  { id: "users", label: "Usuarios", icon: Users },
  { id: "departments", label: "Departamentos", icon: Building2 },
  { id: "roles", label: "Roles", icon: Shield },
  { id: "settings", label: "Configuración", icon: Palette },
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [showDept, setShowDept] = useState(false);
  const [showRole, setShowRole] = useState(false);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const loadAll = useCallback(async () => {
    try {
      const [u, d, r] = await Promise.all([
        base44.entities.User.list().catch(() => []),
        base44.entities.Department.list("-created_date", 50),
        base44.entities.Role.list("-created_date", 50),
      ]);
      setUsers(u || []);
      setDepartments(d || []);
      setRoles(r || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleInvite = async (email, role) => {
    try {
      await base44.users.inviteUser(email, role);
      toast({ title: "Invitación enviada" });
      setShowInvite(false);
      loadAll();
    } catch (err) { toast({ title: "Error al invitar", variant: "destructive" }); }
  };

  const handleCreateDept = async (data) => {
    await base44.entities.Department.create(data);
    toast({ title: "Departamento creado" });
    setShowDept(false);
    loadAll();
  };

  const handleCreateRole = async (data) => {
    await base44.entities.Role.create(data);
    toast({ title: "Rol creado" });
    setShowRole(false);
    loadAll();
  };

  const handleDeleteDept = async (id) => {
    await base44.entities.Department.delete(id);
    setDepartments(prev => prev.filter(d => d.id !== id));
  };

  const filteredUsers = users.filter(u => !search || u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold">Panel Administrativo</h1>
        <p className="text-sm text-muted-foreground mt-1">Gestiona usuarios, departamentos y configuración</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-border overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
              activeTab === tab.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center h-64"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <>
          {activeTab === "users" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar usuarios..." className="pl-9 pr-4 py-2 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm w-56" />
                </div>
                <button onClick={() => setShowInvite(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
                  <Plus className="w-4 h-4" /> Invitar usuario
                </button>
              </div>
              <div className="bg-card border border-border rounded-xl divide-y divide-border">
                {filteredUsers.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 p-4 hover:bg-accent/30 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                      {u.full_name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{u.full_name || "Sin nombre"}</p>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                    </div>
                    <span className={cn("px-2 py-0.5 rounded-md text-[10px] font-medium", u.role === "admin" ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground")}>
                      {u.role === "admin" ? "Admin" : "Usuario"}
                    </span>
                  </div>
                ))}
                {filteredUsers.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">Sin usuarios</p>}
              </div>
            </div>
          )}

          {activeTab === "departments" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">{departments.length} departamentos</p>
                <button onClick={() => setShowDept(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
                  <Plus className="w-4 h-4" /> Nuevo departamento
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {departments.map((d) => (
                  <div key={d.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${d.color}20`, color: d.color }}>
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{d.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{d.description || "Sin descripción"}</p>
                    </div>
                    <button onClick={() => handleDeleteDept(d.id)} className="p-2 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "roles" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">{roles.length} roles</p>
                <button onClick={() => setShowRole(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
                  <Plus className="w-4 h-4" /> Nuevo rol
                </button>
              </div>
              <div className="space-y-2">
                {roles.map((r) => (
                  <div key={r.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${r.color}20`, color: r.color }}>
                      <Shield className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{r.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{r.description || "Sin descripción"}</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {r.can_manage_users && <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">Usuarios</span>}
                      {r.can_manage_documents && <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">Docs</span>}
                      {r.can_manage_contracts && <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">Contratos</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="max-w-md space-y-4">
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="font-heading font-semibold text-sm mb-4 flex items-center gap-2"><Palette className="w-4 h-4" /> Apariencia</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Nombre de la empresa</label>
                    <input defaultValue="Mundo Gráfico" className="w-full px-3 py-2 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Color principal</label>
                    <div className="flex gap-2">
                      {["#1E2A44", "#E89D37", "#3a4a6e", "#f0a85a", "#10b981", "#06b6d4"].map(c => (
                        <button key={c} className="w-8 h-8 rounded-lg ring-2 ring-offset-2 ring-transparent hover:ring-border transition-all" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                  <button className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 flex items-center justify-center gap-2">
                    <Save className="w-4 h-4" /> Guardar cambios
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {showInvite && <InviteModal onClose={() => setShowInvite(false)} onSubmit={handleInvite} />}
      {showDept && <DeptModal onClose={() => setShowDept(false)} onSubmit={handleCreateDept} />}
      {showRole && <RoleModal onClose={() => setShowRole(false)} onSubmit={handleCreateRole} />}
    </div>
  );
}

function InviteModal({ onClose, onSubmit }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Invitar usuario</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(email, role); }} className="space-y-3">
          <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="correo@empresa.com" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" required />
          <select value={role} onChange={e => setRole(e.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm">
            <option value="user">Usuario</option>
            <option value="admin">Administrador</option>
          </select>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Enviar invitación</button>
        </form>
      </div>
    </div>
  );
}

function DeptModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ name: "", description: "", color: "#1E2A44" });
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nuevo departamento</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" required />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm resize-none" />
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Color</label>
            <div className="flex gap-2">
              {["#1E2A44", "#E89D37", "#3a4a6e", "#f0a85a", "#10b981", "#06b6d4", "#ef4444"].map(c => (
                <button key={c} type="button" onClick={() => setForm({ ...form, color: c })} className={cn("w-8 h-8 rounded-lg transition-all", form.color === c && "ring-2 ring-offset-2 ring-foreground")} style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Crear departamento</button>
        </form>
      </div>
    </div>
  );
}

function RoleModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ name: "", description: "", color: "#1E2A44", can_manage_users: false, can_manage_documents: false, can_manage_contracts: false, can_manage_tasks: false, can_view_activity_log: false });
  const perms = [
    { key: "can_manage_users", label: "Gestionar usuarios" },
    { key: "can_manage_documents", label: "Gestionar documentos" },
    { key: "can_manage_contracts", label: "Gestionar contratos" },
    { key: "can_manage_tasks", label: "Gestionar tareas" },
    { key: "can_view_activity_log", label: "Ver bitácora" },
  ];
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nuevo rol</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre del rol" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" required />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm resize-none" />
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Color</label>
            <div className="flex gap-2">
              {["#1E2A44", "#E89D37", "#3a4a6e", "#f0a85a", "#10b981", "#06b6d4", "#ef4444"].map(c => (
                <button key={c} type="button" onClick={() => setForm({ ...form, color: c })} className={cn("w-8 h-8 rounded-lg transition-all", form.color === c && "ring-2 ring-offset-2 ring-foreground")} style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Permisos</p>
            {perms.map(p => (
              <label key={p.key} className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form[p.key]} onChange={e => setForm({ ...form, [p.key]: e.target.checked })} className="rounded" />
                {p.label}
              </label>
            ))}
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Crear rol</button>
        </form>
      </div>
    </div>
  );
}