import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function SkeletonDashboard() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="h-32 rounded-2xl bg-muted/60 animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted/60 animate-pulse" style={{ animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="h-48 rounded-xl bg-muted/60 animate-pulse" />
          <div className="h-48 rounded-xl bg-muted/60 animate-pulse" />
        </div>
        <div className="space-y-6">
          <div className="h-48 rounded-xl bg-muted/60 animate-pulse" />
          <div className="h-48 rounded-xl bg-muted/60 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, color, trend }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
      <div className="flex items-start justify-between">
        <div className={cn("w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform", color)}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend !== undefined && (
          <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-md", trend >= 0 ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600")}>
            {trend >= 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <p className="text-2xl font-heading font-bold mt-3">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

export function Section({ title, icon: Icon, link, children, compact }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-sm transition-shadow flex flex-col flex-1 min-h-0">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-muted-foreground" />
          <h2 className="font-heading font-semibold text-sm">{title}</h2>
        </div>
        <Link to={link} className="text-xs text-indigo-600 hover:underline flex items-center gap-0.5 font-medium">
          Ver todo <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="space-y-1 flex-1 flex flex-col min-h-0 overflow-auto">{children}</div>
    </div>
  );
}

export function Empty({ text }) {
  return <div className="text-sm text-muted-foreground text-center flex-1 flex items-center justify-center min-h-[80px]">{text}</div>;
}

export function FileIcon({ type }) {
  const colors = {
    pdf: "bg-rose-500/10 text-rose-500",
    word: "bg-blue-500/10 text-blue-500",
    excel: "bg-emerald-500/10 text-emerald-500",
    image: "bg-amber-500/10 text-amber-500",
    folder: "bg-indigo-500/10 text-indigo-500",
  };
  return (
    <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", colors[type] || "bg-muted text-muted-foreground")}>
      <FolderOpen className="w-4 h-4" />
    </div>
  );
}

export function ContractBadge({ status }) {
  const map = {
    active: "bg-emerald-500/10 text-emerald-600",
    draft: "bg-muted text-muted-foreground",
    pending_signature: "bg-amber-500/10 text-amber-600",
    expired: "bg-rose-500/10 text-rose-600",
    terminated: "bg-muted text-muted-foreground",
  };
  const labels = { active: "Activo", draft: "Borrador", pending_signature: "Pendiente", expired: "Vencido", terminated: "Terminado" };
  return <span className={cn("px-2 py-0.5 rounded-md text-[10px] font-semibold", map[status] || map.draft)}>{labels[status]}</span>;
}

export function OverdueBadge({ dueDate }) {
  if (!dueDate) return null;
  const overdue = new Date(dueDate) < new Date(new Date().toDateString());
  if (!overdue) return null;
  return (
    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-rose-500/10 text-rose-600 animate-pulse">
      Vencida
    </span>
  );
}