import React, { useState, useEffect } from "react";
import { User, Bell, Shield, Palette, Save, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useTheme } from "next-themes";
import { useToast } from "@/components/ui/use-toast";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(false);

  useEffect(() => {
    base44.auth.me()
      .then((data) => {
        setUser(data);
        setName(data?.full_name || "");
        setEmail(data?.email || "");
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Simulate saving setting details
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast({
        title: "Configuración guardada",
        description: "Tus preferencias se han actualizado correctamente.",
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Ocurrió un error al guardar los cambios.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Configuración</h1>
        <p className="text-sm text-muted-foreground mt-1">Gestiona tu perfil, preferencias y apariencia de la aplicación.</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Nav Tabs */}
        <div className="space-y-2">
          <div className="bg-card border border-border rounded-xl p-3 space-y-1">
            <button
              type="button"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-accent text-accent-foreground animate-none"
            >
              <User className="w-4 h-4" />
              Perfil
            </button>
            <button
              type="button"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-all"
            >
              <Palette className="w-4 h-4" />
              Apariencia
            </button>
            <button
              type="button"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-all"
            >
              <Bell className="w-4 h-4" />
              Notificaciones
            </button>
            <button
              type="button"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-all"
            >
              <Shield className="w-4 h-4" />
              Seguridad
            </button>
          </div>
        </div>

        {/* Form settings */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Section */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-brand" /> Información de Perfil
            </h2>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Nombre completo</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-muted/40 border border-border focus:border-primary outline-none text-sm transition-all"
                  placeholder="Tu nombre completo"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Correo electrónico</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-3.5 py-2 rounded-lg bg-muted/20 border border-border text-muted-foreground outline-none text-sm cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Theme Section */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Palette className="w-4 h-4 text-brand" /> Apariencia
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`p-4 rounded-xl border text-center transition-all ${
                  theme === "light"
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:bg-muted/30"
                }`}
              >
                <div className="w-full h-12 bg-white rounded-lg border border-border mb-3 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">☀️</div>
                </div>
                <span className="text-xs font-medium">Claro</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`p-4 rounded-xl border text-center transition-all ${
                  theme === "dark"
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:bg-muted/30"
                }`}
              >
                <div className="w-full h-12 bg-slate-900 rounded-lg border border-slate-800 mb-3 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">🌙</div>
                </div>
                <span className="text-xs font-medium">Oscuro</span>
              </button>
            </div>
          </div>

          {/* Notifications Section */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Bell className="w-4 h-4 text-brand" /> Notificaciones
            </h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifEmail}
                  onChange={(e) => setNotifEmail(e.target.checked)}
                  className="rounded border-border text-brand focus:ring-brand w-4 h-4"
                />
                <div className="text-sm">
                  <p className="font-medium">Notificaciones por correo electrónico</p>
                  <p className="text-xs text-muted-foreground">Recibe alertas sobre contratos nuevos o actualizados.</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPush}
                  onChange={(e) => setNotifPush(e.target.checked)}
                  className="rounded border-border text-brand focus:ring-brand w-4 h-4"
                />
                <div className="text-sm">
                  <p className="font-medium">Notificaciones Push</p>
                  <p className="text-xs text-muted-foreground">Recibe avisos en tiempo real sobre tareas asignadas.</p>
                </div>
              </label>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Guardar configuración
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
