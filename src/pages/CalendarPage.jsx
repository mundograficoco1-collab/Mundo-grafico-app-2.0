import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

const eventTypes = {
  meeting: { label: "Reunión", color: "#6366f1", bg: "bg-indigo-500/10 text-indigo-600" },
  event: { label: "Evento", color: "#8b5cf6", bg: "bg-violet-500/10 text-violet-600" },
  training: { label: "Capacitación", color: "#f59e0b", bg: "bg-amber-500/10 text-amber-600" },
  vacation: { label: "Vacaciones", color: "#10b981", bg: "bg-emerald-500/10 text-emerald-600" },
  deadline: { label: "Fecha límite", color: "#ef4444", bg: "bg-rose-500/10 text-rose-600" },
  delivery: { label: "Entrega", color: "#06b6d4", bg: "bg-cyan-500/10 text-cyan-600" },
};

const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const dayNames = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadEvents = useCallback(async () => {
    try {
      const data = await base44.entities.CalendarEvent.list("-start_date", 100);
      setEvents(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadEvents(); }, [loadEvents]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = lastDay.getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getEventsForDay = (day) => {
    return events.filter(e => {
      const ed = new Date(e.start_date);
      return ed.getDate() === day && ed.getMonth() === month && ed.getFullYear() === year;
    });
  };

  const today = new Date();
  const isToday = (day) => today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

  const handleCreate = async (data) => {
    await base44.entities.CalendarEvent.create({
      ...data,
      start_date: `${selectedDate}T${data.start_time || "09:00"}`,
      end_date: `${selectedDate}T${data.end_time || "10:00"}`,
      color: eventTypes[data.type]?.color || "#6366f1",
    });
    setShowForm(false);
    loadEvents();
  };

  const upcomingEvents = events
    .filter(e => new Date(e.start_date) >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    .sort((a, b) => new Date(a.start_date) - new Date(b.start_date))
    .slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Calendario</h1>
          <p className="text-sm text-muted-foreground mt-1">{monthNames[month]} {year}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-accent transition-colors"><ChevronLeft className="w-5 h-5" /></button>
          <button onClick={() => setCurrentDate(new Date())} className="px-3 py-2 rounded-lg hover:bg-accent text-sm font-medium transition-colors">Hoy</button>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-accent transition-colors"><ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar grid */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(d => <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startOffset }).map((_, i) => <div key={`empty-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEvents = getEventsForDay(day);
              return (
                <button
                  key={day}
                  onClick={() => { setSelectedDate(`${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`); setShowForm(true); }}
                  className={cn(
                    "aspect-square rounded-lg p-1.5 flex flex-col items-center hover:bg-accent transition-colors text-sm",
                    isToday(day) ? "bg-primary text-primary-foreground font-bold" : "hover:bg-accent"
                  )}
                >
                  <span className={cn("text-xs", isToday(day) && "font-bold")}>{day}</span>
                  {dayEvents.length > 0 && (
                    <div className="flex gap-0.5 mt-auto mb-0.5">
                      {dayEvents.slice(0, 3).map((e, idx) => (
                        <span key={idx} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: e.color || "#6366f1" }} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upcoming events sidebar */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-heading font-semibold text-sm mb-4">Próximos eventos</h2>
          {loading ? (
            <div className="flex justify-center py-8"><div className="w-6 h-6 border-3 border-border border-t-primary rounded-full animate-spin" /></div>
          ) : upcomingEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Sin eventos próximos</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((e) => {
                const tc = eventTypes[e.type] || eventTypes.event;
                return (
                  <div key={e.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="w-1 self-stretch rounded-full" style={{ backgroundColor: e.color || tc.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{e.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-medium", tc.bg)}>{tc.label}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(e.start_date).toLocaleDateString("es", { day: "numeric", month: "short" })}
                        </span>
                      </div>
                      {e.location && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" />{e.location}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showForm && <EventForm date={selectedDate} onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
    </div>
  );
}

function EventForm({ date, onClose, onSubmit }) {
  const [form, setForm] = useState({ title: "", type: "meeting", start_time: "09:00", end_time: "10:00", location: "", description: "" });
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nuevo evento</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título del evento" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" autoFocus required />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm">
              {Object.entries(eventTypes).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Ubicación" className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">Inicio</label>
              <input type="time" value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Fin</label>
              <input type="time" value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
            </div>
          </div>
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2} className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm resize-none" />
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Crear evento</button>
        </form>
      </div>
    </div>
  );
}