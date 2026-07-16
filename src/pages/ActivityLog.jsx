import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Search, History, Filter, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ActivityStats from "@/components/Activity/ActivityStats";
import ActivityTimeline from "@/components/Activity/ActivityTimeline";

const actionOptions = [
  { value: "login", label: "Inicios de sesión" },
  { value: "logout", label: "Cierres de sesión" },
  { value: "create", label: "Creaciones" },
  { value: "update", label: "Actualizaciones" },
  { value: "delete", label: "Eliminaciones" },
  { value: "download", label: "Descargas" },
  { value: "upload", label: "Subidas" },
  { value: "sign", label: "Firmas" },
  { value: "share", label: "Compartidos" },
  { value: "comment", label: "Comentarios" },
];

export default function ActivityLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await base44.entities.ActivityLog.list("-created_date", 200);
      setLogs(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const entityTypes = useMemo(() => {
    const set = new Set(logs.map((l) => l.entity_type).filter(Boolean));
    return Array.from(set).sort();
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return logs.filter((l) => {
      if (actionFilter && l.action !== actionFilter) return false;
      if (entityFilter && l.entity_type !== entityFilter) return false;
      if (!q) return true;
      return (
        l.user_name?.toLowerCase().includes(q) ||
        l.action?.toLowerCase().includes(q) ||
        l.details?.toLowerCase().includes(q)
      );
    });
  }, [logs, search, actionFilter, entityFilter]);

  const hasFilters = search || actionFilter || entityFilter;
  const clearFilters = () => {
    setSearch("");
    setActionFilter("");
    setEntityFilter("");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Bitácora</h1>
          <p className="text-sm text-muted-foreground mt-1">Registro de toda la actividad del sistema</p>
        </div>
      </div>

      {!loading && <ActivityStats logs={logs} />}

      <div className="flex flex-col sm:flex-row gap-2 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por usuario, acción o detalle..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="py-2.5 px-3 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm cursor-pointer"
          >
            <option value="">Todas las acciones</option>
            {actionOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="py-2.5 px-3 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm cursor-pointer"
          >
            <option value="">Todos los módulos</option>
            {entityTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="p-2.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
              title="Limpiar filtros"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center h-64">
          <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 && !hasFilters ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
          <History className="w-12 h-12 mb-3 opacity-40" />
          <p className="text-sm">Sin actividad registrada</p>
        </div>
      ) : (
        <ActivityTimeline logs={filtered} />
      )}
    </div>
  );
}