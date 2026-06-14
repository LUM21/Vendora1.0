import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useStore, storeKeys, uid, type Note, type Vendor } from "@/lib/vendora-store";
import { Plus, Trash2, StickyNote } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/notes")({
  head: () => ({ meta: [{ title: "Notes — Vendora" }] }),
  component: NotesPage,
});

function NotesPage() {
  const [notes, setNotes] = useStore<Note[]>(storeKeys.notes, []);
  const [vendors] = useStore<Vendor[]>(storeKeys.vendors, []);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ vendorId: "", content: "" });

  const save = () => {
    if (!draft.vendorId || !draft.content.trim()) {
      toast.error("Vendor and content are required.");
      return;
    }
    const n: Note = { id: uid(), vendorId: draft.vendorId, content: draft.content.trim(), date: new Date().toISOString() };
    setNotes((prev) => [n, ...prev]);
    setOpen(false);
    setDraft({ vendorId: "", content: "" });
    toast.success("Note added.");
  };

  const remove = (n: Note) => {
    if (!confirm("Delete this note?")) return;
    setNotes((prev) => prev.filter((x) => x.id !== n.id));
  };

  const vendorName = (id: string) => vendors.find((v) => v.id === id)?.name ?? "Unknown vendor";

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
          <p className="text-muted-foreground">Track non-payment reasons and special cases.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="hero"><Plus className="h-4 w-4" /> Add note</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add note</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Vendor</Label>
                <Select value={draft.vendorId} onValueChange={(v) => setDraft({ ...draft, vendorId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                  <SelectContent>
                    {vendors.map((v) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Note</Label>
                <Textarea rows={4} value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder="Explain the situation…" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="hero" onClick={save}>Save note</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {notes.length === 0 ? (
          <div className="sm:col-span-2 rounded-2xl border border-dashed border-border p-12 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-secondary text-primary">
              <StickyNote className="h-5 w-5" />
            </div>
            <p className="mt-3 font-medium">No notes yet</p>
            <p className="text-sm text-muted-foreground">Add notes to document special vendor situations.</p>
          </div>
        ) : notes.map((n) => (
          <div key={n.id} className="rounded-2xl border border-border bg-card p-5 hover:shadow-[var(--shadow-elegant)] transition-shadow">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{vendorName(n.vendorId)}</p>
                <p className="text-xs text-muted-foreground">{new Date(n.date).toLocaleString()}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => remove(n)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap">{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
