import React from "react";
import { LogIn, LogOut, Plus, Pencil, Trash2, Download, Upload, PenTool, Link2, MessageCircle, ClipboardList } from "lucide-react";

const actionIcons = {
  login: LogIn, logout: LogOut, create: Plus, update: Pencil, delete: Trash2,
  download: Download, upload: Upload, sign: PenTool, share: Link2, comment: MessageCircle,
};

function relativeTime(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "hace un momento";
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `hace ${days} d`;
  return new Date(date).toLocaleDateString("es", { day: "numeric", month: "short" });
}

function getGroupLabel(date) {
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today - d.setHours(0, 0, 0, 0)) / 86400000);
  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return "Esta semana";
  if (diffDays < 30) return "Este mes";
  return "Más antiguo";
}

export default function ActivityTimeline({ logs }) {
  const groups = {};
  logs.forEach((log) => {
    const label = getGroupLabel(log.created_date);
    if (!groups[label]) groups[label] = [];
    groups[label].push(log);
  });

  const groupOrder = ["Hoy", "Ayer", "Esta semana", "Este mes", "Más antiguo"];

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <p className="text-sm">No hay actividad que coincida con los filtros</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      {groupOrder.filter((g) => groups[g]).map((label) => (
        <div key={label}>
          <div className="sticky top-16 z-10 px-4 py-2 bg-muted/60 backdrop-blur-sm border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</p>
          </div>
          <div className="relative">
            <div className="absolute left-7 top-0 bottom-0 w-px bg-border" />
            <div className="divide-y divide-border">
              {groups[label].map((log) => (
                <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-accent/30 transition-colors relative">
                  <div className="w-9 h-9 rounded-full bg-brand/10 flex items-center justify-center shrink-0 z-10 border-2 border-card text-brand">
                    {(() => {
                      const Icon = actionIcons[log.action] || ClipboardList;
                      return <Icon className="w-4 h-4" />;
                    })()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-semibold">{log.user_name}</span>{" "}
                      <span className="text-muted-foreground">{log.details || log.action}</span>
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      {log.entity_type && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase">{log.entity_type}</span>
                      )}
                      <span className="text-xs text-muted-foreground">{relativeTime(log.created_date)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}