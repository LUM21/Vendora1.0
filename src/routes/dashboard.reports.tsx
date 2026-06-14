import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, storeKeys, type Payment, type Vendor, type Stall } from "@/lib/vendora-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/dashboard/reports")({
  head: () => ({ meta: [{ title: "Reports — Vendora" }] }),
  component: ReportsPage,
});

type Period = "daily" | "weekly" | "monthly";

function within(date: string, period: Period) {
  const d = new Date(date);
  const now = new Date();
  if (period === "daily") return d.toDateString() === now.toDateString();
  if (period === "weekly") {
    const ms = now.getTime() - d.getTime();
    return ms <= 7 * 24 * 60 * 60 * 1000;
  }
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

function ReportsPage() {
  const [payments] = useStore<Payment[]>(storeKeys.payments, []);
  const [vendors] = useStore<Vendor[]>(storeKeys.vendors, []);
  const [stalls] = useStore<Stall[]>(storeKeys.stalls, []);
  const [period, setPeriod] = useState<Period>("daily");

  const filtered = payments.filter((p) => within(p.date, period));
  const revenue = filtered.reduce((s, p) => s + p.amount, 0);
  const paidIds = new Set(filtered.map((p) => p.vendorId));
  const paid = vendors.filter((v) => paidIds.has(v.id));
  const unpaid = vendors.filter((v) => !paidIds.has(v.id));
  const occupied = stalls.filter((s) => s.vendorId).length;

  const labels: Record<Period, string> = { daily: "Today", weekly: "This week", monthly: "This month" };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">Daily, weekly and monthly summaries.</p>
      </header>

      <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)} className="mt-6">
        <TabsList>
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>

        <TabsContent value={period} className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={`${labels[period]} revenue`} value={`${revenue.toLocaleString()} XAF`} accent />
            <Stat label="Paid vendors" value={paid.length} />
            <Stat label="Unpaid vendors" value={unpaid.length} />
            <Stat label="Stall usage" value={`${occupied}/${stalls.length}`} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ListCard title="Paid vendors" items={paid.map((v) => ({ id: v.id, primary: v.name, secondary: v.product }))} emptyText="No paid vendors in this period." />
            <ListCard title="Unpaid vendors" items={unpaid.map((v) => ({ id: v.id, primary: v.name, secondary: v.product }))} emptyText="Everyone is paid up!" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${accent ? "border-accent/30 bg-accent/5" : "border-border bg-card"}`}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function ListCard({ title, items, emptyText }: { title: string; items: { id: string; primary: string; secondary: string }[]; emptyText: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-semibold">{title} <span className="text-muted-foreground font-normal">({items.length})</span></h2>
      {items.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground text-center">{emptyText}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {items.map((i) => (
            <li key={i.id} className="py-2.5">
              <p className="font-medium">{i.primary}</p>
              <p className="text-xs text-muted-foreground">{i.secondary}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
