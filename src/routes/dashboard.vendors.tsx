import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useStore, storeKeys, uid, type Vendor, type Stall } from "@/lib/vendora-store";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/vendors")({
  head: () => ({ meta: [{ title: "Vendors — Vendora" }] }),
  component: VendorsPage,
});

type Draft = Omit<Vendor, "id" | "createdAt" | "paymentStatus"> & { paymentStatus: Vendor["paymentStatus"] };

const empty: Draft = {
  name: "", phone: "", age: 18, product: "", type: "Shop",
  stallId: undefined, location: "", paymentStatus: "Unpaid",
};

function VendorsPage() {
  const [vendors, setVendors] = useStore<Vendor[]>(storeKeys.vendors, []);
  const [stalls, setStalls] = useStore<Stall[]>(storeKeys.stalls, []);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [q, setQ] = useState("");

  const openCreate = () => { setEditing(null); setDraft(empty); setOpen(true); };
  const openEdit = (v: Vendor) => {
    setEditing(v);
    setDraft({ name: v.name, phone: v.phone, age: v.age, product: v.product, type: v.type, stallId: v.stallId, location: v.location, paymentStatus: v.paymentStatus });
    setOpen(true);
  };

  const availableStalls = (currentId?: string) =>
    stalls.filter((s) => !s.vendorId || s.id === currentId);

  const save = () => {
    if (!draft.name || !draft.phone || !draft.product) {
      toast.error("Name, phone and product are required.");
      return;
    }
    if (draft.type === "Shop" && !draft.stallId) {
      toast.error("Please assign a stall for shop vendors.");
      return;
    }

    if (editing) {
      // Reassign stall if changed
      if (editing.stallId !== draft.stallId) {
        setStalls((prev) => prev.map((s) => {
          if (s.id === editing.stallId) return { ...s, vendorId: undefined };
          if (s.id === draft.stallId) return { ...s, vendorId: editing.id };
          return s;
        }));
      }
      setVendors((prev) => prev.map((v) => v.id === editing.id ? { ...v, ...draft } : v));
      toast.success("Vendor updated.");
    } else {
      const id = uid();
      const newVendor: Vendor = { id, ...draft, createdAt: new Date().toISOString() };
      setVendors((prev) => [newVendor, ...prev]);
      if (draft.stallId) {
        setStalls((prev) => prev.map((s) => s.id === draft.stallId ? { ...s, vendorId: id } : s));
      }
      toast.success("Vendor added.");
    }
    setOpen(false);
  };

  const remove = (v: Vendor) => {
    if (!confirm(`Delete vendor "${v.name}"?`)) return;
    setVendors((prev) => prev.filter((x) => x.id !== v.id));
    if (v.stallId) setStalls((prev) => prev.map((s) => s.id === v.stallId ? { ...s, vendorId: undefined } : s));
    toast.success("Vendor removed.");
  };

  const stallCode = (id?: string) => stalls.find((s) => s.id === id)?.code ?? "—";

  const filtered = vendors.filter((v) =>
    [v.name, v.phone, v.product, v.location ?? ""].join(" ").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendors</h1>
          <p className="text-muted-foreground">Manage shop and roadside vendors.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="hero" onClick={openCreate}><Plus className="h-4 w-4" /> Add vendor</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit vendor" : "Add new vendor"}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Name</Label>
                <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Age</Label>
                <Input type="number" value={draft.age} onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Product sold</Label>
                <Input value={draft.product} onChange={(e) => setDraft({ ...draft, product: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Vendor type</Label>
                <Select value={draft.type} onValueChange={(v) => setDraft({ ...draft, type: v as Vendor["type"], stallId: v === "Roadside" ? undefined : draft.stallId })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Shop">Shop</SelectItem>
                    <SelectItem value="Roadside">Roadside</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Payment status</Label>
                <Select value={draft.paymentStatus} onValueChange={(v) => setDraft({ ...draft, paymentStatus: v as Vendor["paymentStatus"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Unpaid">Unpaid</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {draft.type === "Shop" ? (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Stall</Label>
                  <Select value={draft.stallId ?? ""} onValueChange={(v) => setDraft({ ...draft, stallId: v })}>
                    <SelectTrigger><SelectValue placeholder="Assign a stall" /></SelectTrigger>
                    <SelectContent>
                      {availableStalls(editing?.stallId).map((s) => (
                        <SelectItem key={s.id} value={s.id}>{s.code} • {s.section}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Location description</Label>
                  <Input value={draft.location ?? ""} onChange={(e) => setDraft({ ...draft, location: e.target.value })} placeholder="e.g. Near main gate" />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="hero" onClick={save}>{editing ? "Save changes" : "Add vendor"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="mt-6 flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search vendors…" className="pl-9" />
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Stall / Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">No vendors yet. Click "Add vendor" to get started.</td></tr>
              ) : filtered.map((v) => (
                <tr key={v.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{v.name}<div className="text-xs text-muted-foreground">Age {v.age}</div></td>
                  <td className="px-4 py-3">{v.phone}</td>
                  <td className="px-4 py-3">{v.product}</td>
                  <td className="px-4 py-3"><Badge variant={v.type === "Shop" ? "default" : "secondary"}>{v.type}</Badge></td>
                  <td className="px-4 py-3">{v.type === "Shop" ? stallCode(v.stallId) : v.location || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge className={v.paymentStatus === "Paid" ? "bg-success text-success-foreground" : "bg-warning text-warning-foreground"}>
                      {v.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(v)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => remove(v)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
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
