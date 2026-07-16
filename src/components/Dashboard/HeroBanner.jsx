import React from "react";
import { Link } from "react-router-dom";
import { Plus, FileText, Calendar, CheckSquare, Sparkles } from "lucide-react";

function getGreeting(hour) {
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

export default function HeroBanner({ user }) {
  const now = new Date();
  const firstName = user?.full_name?.split(" ")[0] || "Usuario";
  const dateStr = now.toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const quickActions = [
    { label: "Nueva tarea", icon: Plus, path: "/tasks", color: "bg-brand hover:bg-orange-600" },
    { label: "Subir documento", icon: FileText, path: "/documents", color: "bg-white/15 hover:bg-white/25" },
    { label: "Crear evento", icon: Calendar, path: "/calendar", color: "bg-white/15 hover:bg-white/25" },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E2A44] via-[#26335a] to-[#1E2A44] p-6 sm:p-8 text-white shadow-lg">
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand/20 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl" />
      <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-pink-400/20 rounded-full translate-y-1/2 blur-2xl" />

      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-medium mb-3">
            <Sparkles className="w-3 h-3" />
            <span className="capitalize">{dateStr}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight">
            {getGreeting(now.getHours())}, {firstName}
          </h1>
          <p className="text-sm text-white/80 mt-1.5">Aquí tienes un resumen de tu jornada laboral</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickActions.map((a) => (
            <Link
              key={a.label}
              to={a.path}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg ${a.color} text-white text-sm font-medium transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5`}
            >
              <a.icon className="w-4 h-4" /> {a.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}