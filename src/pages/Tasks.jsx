import React, { useState, useEffect, useCallback } from "react";
import { Plus, Clock, User, X, CheckCircle2, Circle, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

const columns = [
  { id: "pending", label: "Pendiente", color: "bg-slate-400" },
  { id: "in_progress", label: "En proceso", color: "bg-blue-500" },
  { id: "review", label: "Revisión", color: "bg-amber-500" },
  { id: "done", label: "Finalizado", color: "bg-emerald-500" },
];

const priorityLabels = { urgent: "Urgente", high: "Alta", medium: "Media", low: "Baja" };
const priorityColors = {
  urgent: "border-l-rose-500", high: "border-l-orange-500", medium: "border-l-blue-500", low: "border-l-emerald-500"
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  const loadTasks = useCallback(async () => {
    try {
      const data = await base44.entities.Task.list("-updated_date", 50);
      setTasks(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    loadTasks();
  }, [loadTasks]);

  const handleCreate = async (data) => {
    await base44.entities.Task.create({ ...data, assignee_name: user?.full_name });
    toast({ title: "Tarea creada" });
    setShowForm(false);
    loadTasks();
  };

  const handleStatusChange = async (taskId, newStatus) => {
    await base44.entities.Task.update(taskId, { status: newStatus });
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleDelete = async (id) => {
    await base44.entities.Task.delete(id);
    setTasks(prev => prev.filter(t => t.id !== id));
    setSelectedTask(null);
    toast({ title: "Tarea eliminada" });
  };

  const tasksByStatus = (status) => tasks.filter(t => t.status === status || (status === "pending" && (!t.status || t.status === "pending")));

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Tareas y Pendientes</h1>
          <p className="text-sm text-muted-foreground mt-1">{tasks.length} tareas en total</p>
        </div>
        <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nueva tarea
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center h-64"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto">
          {columns.map((col) => (
            <div key={col.id} className="bg-muted/30 rounded-xl p-3 min-h-[200px]">
              <div className="flex items-center gap-2 mb-3 px-1">
                <span className={cn("w-2.5 h-2.5 rounded-full", col.color)} />
                <h3 className="text-sm font-semibold">{col.label}</h3>
                <span className="text-xs text-muted-foreground ml-auto">{tasksByStatus(col.id).length}</span>
              </div>
              <div className="space-y-2.5">
                {tasksByStatus(col.id).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={cn("bg-card border border-border border-l-4 rounded-lg p-3 cursor-pointer hover:shadow-md transition-all", priorityColors[task.priority] || priorityColors.medium)}
                  >
                    <p className="text-sm font-medium leading-snug">{task.title}</p>
                    {task.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>}
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-[10px] font-semibold uppercase text-muted-foreground">{priorityLabels[task.priority]}</span>
                      {task.due_date && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />{new Date(task.due_date).toLocaleDateString("es", { day: "numeric", month: "short" })}
                        </span>
                      )}
                    </div>
                    {task.checklist?.length > 0 && (
                      <div className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3" />
                        {task.checklist.filter(c => c.done).length}/{task.checklist.length}
                      </div>
                    )}
                  </div>
                ))}
                {tasksByStatus(col.id).length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">Sin tareas</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create form modal */}
      {showForm && <TaskForm onClose={() => setShowForm(false)} onSubmit={handleCreate} />}

      {/* Task detail modal */}
      {selectedTask && (
        <TaskDetail
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function TaskForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({ title: "", description: "", priority: "medium", due_date: "", status: "pending" });

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nueva tarea</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
          <input
            value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="Título de la tarea"
            className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm"
            required
          />
          <textarea
            value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Descripción"
            rows={3}
            className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm resize-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm">
              <option value="urgent">Urgente</option>
              <option value="high">Alta</option>
              <option value="medium">Media</option>
              <option value="low">Baja</option>
            </select>
            <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} className="px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            Crear tarea
          </button>
        </form>
      </div>
    </div>
  );
}

function TaskDetail({ task, onClose, onStatusChange, onDelete }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h2 className="font-heading font-semibold text-lg">{task.title}</h2>
            {task.assignee_name && <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><User className="w-3 h-3" /> {task.assignee_name}</p>}
          </div>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        {task.description && <p className="text-sm text-muted-foreground mb-4">{task.description}</p>}
        {task.due_date && (
          <div className="flex items-center gap-2 text-sm mb-4">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span>Vence: {new Date(task.due_date).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
        )}
        <div className="space-y-2 mb-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Cambiar estado</p>
          <div className="flex flex-wrap gap-2">
            {columns.map((col) => (
              <button
                key={col.id}
                onClick={() => onStatusChange(task.id, col.id)}
                className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors", task.status === col.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent")}
              >
                {col.label}
              </button>
            ))}
          </div>
        </div>
        {task.checklist?.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Checklist</p>
            <div className="space-y-1.5">
              {task.checklist.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-muted-foreground" />}
                  <span className={item.done ? "line-through text-muted-foreground" : ""}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <button onClick={() => onDelete(task.id)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-rose-600 hover:bg-rose-500/10 text-sm font-medium transition-colors">
          <Trash2 className="w-4 h-4" /> Eliminar tarea
        </button>
      </div>
    </div>
  );
}