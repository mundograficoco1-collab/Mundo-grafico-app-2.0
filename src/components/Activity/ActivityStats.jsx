import React from "react";
import { Activity, Users, TrendingUp, Calendar } from "lucide-react";

export default function ActivityStats({ logs }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCount = logs.filter((l) => new Date(l.created_date) >= today).length;

  const activeUsers = new Set(logs.map((l) => l.user_id).filter(Boolean)).size;

  const actionCounts = {};
  logs.forEach((l) => {
    if (l.action) actionCounts[l.action] = (actionCounts[l.action] || 0) + 1;
  });
  const topAction = Object.entries(actionCounts).sort((a, b) => b[1] - a[1])[0];
  const actionLabels = {
    login: "Inicios de sesión", logout: "Cierres de sesión", create: "Creaciones",
    update: "Actualizaciones", delete: "Eliminaciones", download: "Descargas",
    upload: "Subidas", sign: "Firmas", share: "Compartidos", comment: "Comentarios",
  };

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekCount = logs.filter((l) => new Date(l.created_date) >= weekAgo).length;

  const stats = [
    { label: "Acciones hoy", value: todayCount, icon: Activity, color: "from-indigo-500 to-violet-600" },
    { label: "Usuarios activos", value: activeUsers, icon: Users, color: "from-emerald-500 to-teal-600" },
    { label: "Últimos 7 días", value: weekCount, icon: Calendar, color: "from-amber-500 to-orange-600" },
    {
      label: "Actividad principal",
      value: topAction ? actionLabels[topAction[0]] || topAction[0] : "—",
      icon: TrendingUp,
      color: "from-rose-500 to-pink-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {stats.map((s) => (
        <div key={s.label} className="bg-card border border-border rounded-xl p-4">
          <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
            <s.icon className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} />
          </div>
          <p className="text-2xl font-heading font-bold leading-none">{typeof s.value === "number" ? s.value : <span className="text-sm font-semibold capitalize">{s.value}</span>}</p>
          <p className="text-xs text-muted-foreground mt-1.5">{s.label}</p>
        </div>
      ))}
    </div>
  );
}