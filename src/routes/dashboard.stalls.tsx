import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useStore, storeKeys, type Stall, type Vendor } from "@/lib/vendora-store";
import { Store, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/stalls")({
  head: () => ({ meta: [{ title: "Stalls — Vendora" }] }),
  component: StallsPage,
});

function StallsPage() {
  const [stalls, setStalls] = useStore<Stall[]>(storeKeys.stalls, []);
  const [vendors, setVendors] = useStore<Vendor[]>(storeKeys.vendors, []);
  const [assigning, setAssigning] = useState<Stall | null>(null);
  const [vendorId, setVendorId] = useState<string>("");

  const occupied = stalls.filter((s) => s.vendorId).length;

  const eligibleVendors = vendors.filter((v) => v.type === "Shop" && (!v.stallId || v.stallId === assigning?.id));

  const assign = () => {
    if (!assigning) return;
    if (!vendorId) {
      // unassign
      setStalls((prev) => prev.map((s) => s.id === assigning.id ? { ...s, vendorId: undefined } : s));
      if (assigning.vendorId) {
        setVendors((prev) => prev.map((v) => v.id === assigning.vendorId ? { ...v, stallId: undefined } : v));
      }
      toast.success(`Stall ${assigning.code} freed.`);
    } else {
      setStalls((prev) => prev.map((s) => {
        if (s.id === assigning.id) return { ...s, vendorId };
        if (s.vendorId === vendorId) return { ...s, vendorId: undefined };
        return s;
      }));
      setVendors((prev) => prev.map((v) => v.id === vendorId ? { ...v, stallId: assigning.id } : v));
      toast.success(`Stall ${assigning.code} assigned.`);
    }
    setAssigning(null);
    setVendorId("");
  };

  const grouped = stalls.reduce<Record<string, Stall[]>>((acc, s) => {
    (acc[s.section] ??= []).push(s);
    return acc;
  }, {});

  const vendorById = (id?: string) => vendors.find((v) => v.id === id);

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Stalls</h1>
          <p className="text-muted-foreground">{occupied} occupied of {stalls.length} total</p>
        </div>
      </header>

      <div className="mt-8 space-y-8">
        {Object.entries(grouped).map(([section, list]) => (
          <div key={section}>
            <h2 className="font-semibold mb-3">{section}</h2>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {list.map((s) => {
                const v = vendorById(s.vendorId);
                const isOccupied = !!s.vendorId;
                return (
                  <button
                    key={s.id}
                    onClick={() => { setAssigning(s); setVendorId(s.vendorId ?? ""); }}
                    className={`text-left rounded-xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elegant)] ${
                      isOccupied ? "border-primary/30 bg-primary/5" : "border-border bg-card"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-lg">{s.code}</span>
                      <span className={`grid h-7 w-7 place-items-center rounded-md ${isOccupied ? "bg-primary text-primary-foreground" : "bg-success/15 text-success"}`}>
                        {isOccupied ? <Store className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      {isOccupied ? "Occupied" : "Available"}
                    </p>
                    <p className="mt-1 text-sm font-medium truncate">{v?.name ?? "—"}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!assigning} onOpenChange={(o) => !o && setAssigning(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign stall {assigning?.code}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Vendor</Label>
            <Select value={vendorId || "__none__"} onValueChange={(v) => setVendorId(v === "__none__" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">— Unassigned —</SelectItem>
                {eligibleVendors.map((v) => (
                  <SelectItem key={v.id} value={v.id}>{v.name} • {v.product}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {eligibleVendors.length === 0 && (
              <p className="text-xs text-muted-foreground">No eligible shop vendors. Add a shop vendor first.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAssigning(null)}>Cancel</Button>
            <Button variant="hero" onClick={assign}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
