import React, { useMemo } from "react";
import { Wallet, TrendingUp, AlertCircle } from "lucide-react";

export default function FinancialSummary({ contracts }) {
  const { activeTotal, expiringTotal, expiringCount, activeCount } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const in30 = new Date(today);
    in30.setDate(in30.getDate() + 30);

    const active = contracts.filter((c) => c.status === "active");
    const activeTotal = active.reduce((sum, c) => sum + (c.value || 0), 0);

    const expiring = active.filter((c) => {
      if (!c.expiry_date) return false;
      const d = new Date(c.expiry_date);
      return d >= today && d <= in30;
    });
    const expiringTotal = expiring.reduce((sum, c) => sum + (c.value || 0), 0);

    return {
      activeTotal,
      expiringTotal,
      expiringCount: expiring.length,
      activeCount: active.length,
    };
  }, [contracts]);

  const fmt = (n) =>
    new Intl.NumberFormat("es", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow flex-1 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
          <Wallet className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="font-heading font-semibold text-sm">Resumen financiero</h2>
          <p className="text-xs text-muted-foreground">{activeCount} contratos activos</p>
        </div>
      </div>

      <div className="space-y-3 flex-1 flex flex-col justify-center">
        <div className="p-3 rounded-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/10">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
            <TrendingUp className="w-3.5 h-3.5" /> Valor en cartera
          </div>
          <p className="text-xl font-heading font-bold text-emerald-600">{fmt(activeTotal)}</p>
        </div>

        <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <AlertCircle className="w-3.5 h-3.5" /> Vencen en 30 días
              </div>
              <p className="text-lg font-heading font-bold text-amber-600">{fmt(expiringTotal)}</p>
            </div>
            <span className="text-xs font-semibold px-2 py-1 rounded-md bg-amber-500/10 text-amber-600">
              {expiringCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}