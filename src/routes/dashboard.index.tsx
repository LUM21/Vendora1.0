import { createFileRoute } from "@tanstack/react-router";
import { useStore, storeKeys, getAdmin, type Vendor, type Stall, type Payment } from "@/lib/vendora-store";
import { Users, CheckCircle2, AlertCircle, Store, TrendingUp, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [{ title: "Dashboard — Vendora" }] }),
  component: DashboardHome,
});

function StatCard({ icon: Icon, label, value, tone = "default" }: {
  icon: LucideIcon; label: string; value: string | number;
  tone?: "default" | "success" | "warning" | "accent";
}) {
  const toneClass = {
    default: "bg-secondary text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/20 text-warning-foreground",
    accent: "bg-accent/15 text-accent",
  }[tone];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 hover:shadow-[var(--shadow-elegant)] transition-shadow">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <div className={`grid h-9 w-9 place-items-center rounded-lg ${toneClass}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function DashboardHome() {
  const admin = getAdmin();
  const [vendors] = useStore<Vendor[]>(storeKeys.vendors, []);
  const [stalls] = useStore<Stall[]>(storeKeys.stalls, []);
  const [payments] = useStore<Payment[]>(storeKeys.payments, []);

  const paid = vendors.filter((v) => v.paymentStatus === "Paid").length;
  const unpaid = vendors.length - paid;
  const occupied = stalls.filter((s) => s.vendorId).length;
  const available = stalls.length - occupied;
  const revenue = payments.reduce((sum, p) => sum + p.amount, 0);

  const recent = [...payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const vendorById = (id: string) => vendors.find((v) => v.id === id)?.name ?? "Unknown";

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back, {admin?.name}</p>
          <h1 className="text-3xl font-bold tracking-tight">{admin?.marketName}</h1>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Today</p>
          <p className="font-medium">{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={Users} label="Total vendors" value={vendors.length} />
        <StatCard icon={CheckCircle2} label="Paid vendors" value={paid} tone="success" />
        <StatCard icon={AlertCircle} label="Unpaid vendors" value={unpaid} tone="warning" />
        <StatCard icon={Store} label="Occupied stalls" value={`${occupied}/${stalls.length}`} />
        <StatCard icon={Store} label="Available stalls" value={available} tone="accent" />
        <StatCard icon={TrendingUp} label="Total revenue" value={`${revenue.toLocaleString()} XAF`} tone="success" />
      </div>

      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent payments</h2>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No payments recorded yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((p) => (
                <li key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{vendorById(p.vendorId)}</p>
                    <p className="text-xs text-muted-foreground">{p.type} • {new Date(p.date).toLocaleDateString()}</p>
                  </div>
                  <p className="font-semibold text-success">+{p.amount.toLocaleString()} XAF</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl p-6 text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
          <h2 className="text-lg font-semibold">Stall occupancy</h2>
          <p className="mt-1 text-sm text-white/85">Live snapshot of your market.</p>
          <div className="mt-6">
            <div className="flex items-end justify-between">
              <p className="text-5xl font-bold">{stalls.length ? Math.round((occupied / stalls.length) * 100) : 0}%</p>
              <p className="text-sm text-white/85">{occupied} / {stalls.length}</p>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${stalls.length ? (occupied / stalls.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
