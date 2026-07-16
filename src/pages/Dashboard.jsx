import React, { useState, useEffect, useCallback } from "react";
import { CheckSquare, FolderOpen, FileText, Calendar, Clock, Activity as ActivityIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import HeroBanner from "@/components/Dashboard/HeroBanner";
import ProductivityChart from "@/components/Dashboard/ProductivityChart";
import FinancialSummary from "@/components/Dashboard/FinancialSummary";
import WorkloadChart from "@/components/Dashboard/WorkloadChart";
import TodayAgenda from "@/components/Dashboard/TodayAgenda";
import { SkeletonDashboard, StatCard, Section, Empty, FileIcon, ContractBadge, OverdueBadge } from "@/components/Dashboard/DashboardParts";

const priorityColors = {
  urgent: "bg-rose-500/10 text-rose-600",
  high: "bg-orange-500/10 text-orange-600",
  medium: "bg-blue-500/10 text-blue-600",
  low: "bg-emerald-500/10 text-emerald-600",
};

const statusLabels = {
  pending: "Pendiente", in_progress: "En proceso", review: "Revisión", done: "Finalizado", cancelled: "Cancelado"
};

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [events, setEvents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const me = await base44.auth.me();
      setUser(me);
      const [t, d, c, e, a, an] = await Promise.all([
        base44.entities.Task.list("-created_date", 50),
        base44.entities.Document.list("-created_date", 5),
        base44.entities.Contract.list("-created_date", 50),
        base44.entities.CalendarEvent.list("-start_date", 20),
        base44.entities.ActivityLog.list("-created_date", 8),
        base44.entities.Announcement.list("-created_date", 3),
      ]);
      setTasks(t || []);
      setDocuments(d || []);
      setContracts(c || []);
      setEvents(e || []);
      setActivities(a || []);
      setAnnouncements(an || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) return <SkeletonDashboard />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <HeroBanner user={user} />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckSquare} label="Tareas pendientes" value={tasks.filter(t => t.status !== "done").length} color="from-brand to-orange-600" />
        <StatCard icon={FileText} label="Contratos activos" value={contracts.filter(c => c.status === "active").length} color="from-emerald-500 to-teal-500" />
        <StatCard icon={FolderOpen} label="Documentos" value={documents.length} color="from-primary to-[#3a4a6e]" />
        <StatCard icon={Calendar} label="Próximos eventos" value={events.length} color="from-rose-500 to-pink-500" />
      </div>

      {/* Productivity chart */}
      <ProductivityChart tasks={tasks} />

      {/* Agenda + Financial + Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2">
          <TodayAgenda events={events} tasks={tasks} />
        </div>
        <div className="flex flex-col gap-6">
          <FinancialSummary contracts={contracts} />
          <WorkloadChart tasks={tasks} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Announcements */}
          {announcements.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5 flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                <h2 className="font-heading font-semibold text-sm">Anuncios</h2>
              </div>
              <div className="space-y-3">
                {announcements.map((a) => (
                  <div key={a.id} className="p-3 rounded-lg bg-gradient-to-r from-brand/5 to-orange-500/5 border border-brand/10 hover:shadow-sm transition-shadow">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          <Section title="Mis pendientes" icon={CheckSquare} link="/tasks">
            {tasks.length === 0 ? (
              <Empty text="No hay tareas recientes" />
            ) : (
              tasks.map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <div className={cn("px-2 py-1 rounded-md text-[10px] font-semibold uppercase", priorityColors[t.priority] || priorityColors.medium)}>
                    {t.priority}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{statusLabels[t.status]}</p>
                  </div>
                  <OverdueBadge dueDate={t.due_date} />
                  {t.due_date && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(t.due_date).toLocaleDateString("es", { day: "numeric", month: "short" })}
                    </div>
                  )}
                </div>
              ))
            )}
          </Section>

          {/* Documents */}
          <Section title="Archivos recientes" icon={FolderOpen} link="/documents">
            {documents.length === 0 ? (
              <Empty text="No hay archivos recientes" />
            ) : (
              documents.map((d) => (
                <div key={d.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <FileIcon type={d.file_type} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.owner_name || "Yo"}</p>
                  </div>
                </div>
              ))
            )}
          </Section>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          {/* Contracts */}
          <Section title="Contratos recientes" icon={FileText} link="/contracts" compact>
            {contracts.length === 0 ? (
              <Empty text="Sin contratos" />
            ) : (
              contracts.slice(0, 4).map((c) => (
                <div key={c.id} className="p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate">{c.title}</p>
                    <ContractBadge status={c.status} />
                  </div>
                  {c.expiry_date && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Vence {new Date(c.expiry_date).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  )}
                </div>
              ))
            )}
          </Section>

          {/* Events */}
          <Section title="Próximos eventos" icon={Calendar} link="/calendar" compact>
            {events.length === 0 ? (
              <Empty text="Sin eventos" />
            ) : (
              events.slice(0, 4).map((e) => (
                <div key={e.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="w-10 h-10 rounded-lg flex flex-col items-center justify-center text-white text-xs font-bold shadow-sm" style={{ backgroundColor: e.color || "#6366f1" }}>
                    {new Date(e.start_date).getDate()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{e.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{new Date(e.start_date).toLocaleDateString("es", { month: "long" })}</p>
                  </div>
                </div>
              ))
            )}
          </Section>

          {/* Activity */}
          <Section title="Actividad reciente" icon={ActivityIcon} link="/activity" compact>
            {activities.length === 0 ? (
              <Empty text="Sin actividad" />
            ) : (
              activities.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-start gap-2.5 p-2">
                  <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-semibold shrink-0">
                    {a.user_name?.charAt(0).toUpperCase()}
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    <span className="font-medium text-foreground">{a.user_name}</span> {a.details || a.action}
                  </p>
                </div>
              ))
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}