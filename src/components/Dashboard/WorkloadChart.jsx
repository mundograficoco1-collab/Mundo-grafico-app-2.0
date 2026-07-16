import React, { useMemo } from "react";
import { Users } from "lucide-react";

const COLORS = ["#1E2A44", "#E89D37", "#3a4a6e", "#f0a85a", "#5a6a8e", "#d4882a", "#7a8aae", "#b87020"];

export default function WorkloadChart({ tasks }) {
  const data = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      const name = t.assignee_name || "Sin asignar";
      if (!map[name]) map[name] = { name, total: 0, pending: 0 };
      map[name].total += 1;
      if (t.status !== "done") map[name].pending += 1;
    });
    return Object.values(map)
      .sort((a, b) => b.total - a.total)
      .slice(0, 6)
      .map((m, i) => ({ ...m, fill: COLORS[i % COLORS.length] }));
  }, [tasks]);

  const maxTotal = Math.max(...data.map((d) => d.total), 1);

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow flex-1 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-orange-600 flex items-center justify-center">
          <Users className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="font-heading font-semibold text-sm">Carga del equipo</h2>
          <p className="text-xs text-muted-foreground">Tareas por miembro · pendientes / total</p>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center flex-1 flex items-center justify-center">Sin tareas asignadas</p>
      ) : (
        <div className="space-y-3 flex-1 flex flex-col justify-center">
          {data.map((m) => (
            <div key={m.name}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium truncate flex-1">{m.name}</span>
                <span className="text-xs text-muted-foreground ml-2">
                  <span className="font-semibold text-foreground">{m.pending}</span>/{m.total}
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(m.total / maxTotal) * 100}%`, backgroundColor: m.fill }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}