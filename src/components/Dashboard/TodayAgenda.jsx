import React, { useMemo } from "react";
import { Calendar, CheckSquare, Clock, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";

function isToday(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const today = new Date();
  return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
}

const priorityColors = {
  urgent: "bg-rose-500/10 text-rose-600 border-rose-500/20",
  high: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  medium: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  low: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
};

export default function TodayAgenda({ events, tasks }) {
  const items = useMemo(() => {
    const todayEvents = events
      .filter((e) => isToday(e.start_date))
      .map((e) => ({
        id: e.id,
        type: "event",
        title: e.title,
        time: new Date(e.start_date).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
        color: e.color || "#6366f1",
        location: e.location,
      }));

    const todayTasks = tasks
      .filter((t) => isToday(t.due_date) && t.status !== "done")
      .map((t) => ({
        id: t.id,
        type: "task",
        title: t.title,
        priority: t.priority,
        status: t.status,
      }));

    return { todayEvents, todayTasks };
  }, [events, tasks]);

  const total = items.todayEvents.length + items.todayTasks.length;

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <Calendar className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-sm">Agenda de hoy</h2>
            <p className="text-xs text-muted-foreground capitalize">
              {new Date().toLocaleDateString("es", { day: "numeric", month: "long" })}
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2 py-1 rounded-md bg-muted text-muted-foreground">
          {total} {total === 1 ? "ítem" : "ítems"}
        </span>
      </div>

      {total === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-muted-foreground">
          <CircleDot className="w-8 h-8 mb-2 opacity-40" />
          <p className="text-sm">Día libre — sin eventos ni vencimientos</p>
        </div>
      ) : (
        <div className="space-y-4 flex-1">
          {items.todayEvents.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Eventos</p>
              <div className="space-y-2">
                {items.todayEvents.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-accent/50 transition-colors">
                    <div className="flex items-center gap-1.5 w-16 shrink-0">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs font-medium">{e.time}</span>
                    </div>
                    <div className="w-1 h-8 rounded-full shrink-0" style={{ backgroundColor: e.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{e.title}</p>
                      {e.location && <p className="text-xs text-muted-foreground truncate">{e.location}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {items.todayTasks.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Vencimientos</p>
              <div className="space-y-2">
                {items.todayTasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-accent/50 transition-colors">
                    <CheckSquare className="w-4 h-4 text-muted-foreground shrink-0" />
                    <p className="text-sm font-medium truncate flex-1">{t.title}</p>
                    <span className={cn("px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase border", priorityColors[t.priority] || priorityColors.medium)}>
                      {t.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}