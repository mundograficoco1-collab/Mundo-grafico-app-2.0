import React, { useMemo } from "react";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";

export default function ProductivityChart({ tasks }) {
  const { data, completionRate, doneCount, total } = useMemo(() => {
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push({
        date: d,
        label: d.toLocaleDateString("es", { weekday: "short" }),
        created: 0,
      });
    }

    tasks.forEach((t) => {
      if (!t.created_date) return;
      const cd = new Date(t.created_date);
      cd.setHours(0, 0, 0, 0);
      const found = days.find((d) => d.date.getTime() === cd.getTime());
      if (found) found.created += 1;
    });

    const total = tasks.length;
    const doneCount = tasks.filter((t) => t.status === "done").length;
    const completionRate = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    return { data: days, completionRate, doneCount, total };
  }, [tasks]);

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-orange-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-sm">Productividad semanal</h2>
            <p className="text-xs text-muted-foreground">Tareas creadas · últimos 7 días</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-heading font-bold">{completionRate}%</p>
          <p className="text-[10px] text-muted-foreground">{doneCount}/{total} completadas</p>
        </div>
      </div>

      <div className="h-32 -mx-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
            <defs>
              <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E89D37" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#E89D37" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
            />
            <Area
              type="monotone"
              dataKey="created"
              stroke="#E89D37"
              strokeWidth={2}
              fill="url(#prodGrad)"
              name="Tareas"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand to-orange-600 rounded-full transition-all duration-700"
          style={{ width: `${completionRate}%` }}
        />
      </div>
    </div>
  );
}