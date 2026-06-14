import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useStore, storeKeys, uid, type Payment, type Vendor } from "@/lib/vendora-store";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/payments")({
  head: () => ({ meta: [{ title: "Payments — Vendora" }] }),
  component: PaymentsPage,
});

function PaymentsPage() {
  const [payments, setPayments] = useStore<Payment[]>(storeKeys.payments, []);
  const [vendors, setVendors] = useStore<Vendor[]>(storeKeys.vendors, []);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ vendorId: "", amount: 1000, type: "Daily" as Payment["type"], date: new Date().toISOString().slice(0, 10) });

  const save = () => {
    if (!draft.vendorId || !draft.amount) {
      toast.error("Vendor and amount are required.");
      return;
    }
    const p: Payment = { id: uid(), ...draft };
    setPayments((prev) => [p, ...prev]);
    setVendors((prev) => prev.map((v) => v.id === draft.vendorId ? { ...v, paymentStatus: "Paid" } : v));
    toast.success("Payment recorded.");
    setOpen(false);
    setDraft({ vendorId: "", amount: 1000, type: "Daily", date: new Date().toISOString().slice(0, 10) });
  };

  const remove = (p: Payment) => {
    if (!confirm("Delete this payment?")) return;
    setPayments((prev) => prev.filter((x) => x.id !== p.id));
    toast.success("Payment removed.");
  };

  const vendorName = (id: string) => vendors.find((v) => v.id === id)?.name ?? "—";
  const total = payments.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">Total collected: <span className="font-semibold text-success">{total.toLocaleString()} XAF</span></p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="hero"><Plus className="h-4 w-4" /> Record payment</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Record payment</DialogTitle></DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Vendor</Label>
                <Select value={draft.vendorId} onValueChange={(v) => setDraft({ ...draft, vendorId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                  <SelectContent>
                    {vendors.map((v) => <SelectItem key={v.id} value={v.id}>{v.name} • {v.product}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Amount (XAF)</Label>
                <Input type="number" value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })} />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={draft.type} onValueChange={(v) => setDraft({ ...draft, type: v as Payment["type"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Daily">Daily</SelectItem>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Date</Label>
                <Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="hero" onClick={save}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="mt-6 rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No payments yet.</td></tr>
              ) : [...payments].sort((a, b) => b.date.localeCompare(a.date)).map((p) => (
                <tr key={p.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3">{new Date(p.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-medium">{vendorName(p.vendorId)}</td>
                  <td className="px-4 py-3">{p.type}</td>
                  <td className="px-4 py-3 text-right font-semibold text-success">+{p.amount.toLocaleString()} XAF</td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="icon" onClick={() => remove(p)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
