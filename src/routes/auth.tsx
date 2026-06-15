import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2 } from "lucide-react";
import { getAdmin, setAdmin, setSession, initVendora } from "@/lib/vendora-store";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    mode: (s.mode as string) === "signup" ? "signup" : "login",
  }),
  head: () => ({
    meta: [
      { title: "Sign in — Vendora" },
      { name: "description", content: "Sign in or create your Vendora admin account to manage your market." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode: initialMode } = Route.useSearch();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const navigate = useNavigate();

  useEffect(() => { initVendora(); }, []);

  const [form, setForm] = useState({ name: "", email: "", password: "", marketName: "" });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const existing = getAdmin();

    if (mode === "signup") {
      if (!form.name || !form.email || !form.password || !form.marketName) {
        toast.error("Please complete all fields.");
        return;
      }
      setAdmin({ name: form.name, email: form.email.toLowerCase(), password: form.password, marketName: form.marketName });
      setSession({ email: form.email.toLowerCase() });
      toast.success(`Welcome to Vendora, ${form.name}!`);
      navigate({ to: "/dashboard" });
      return;
    }

    if (!existing) {
      toast.error("No admin account yet. Please sign up.");
      setMode("signup");
      navigate({ to: "/auth", search: { mode: "signup" } });
      return;
    }
    if (existing.email !== form.email.toLowerCase() || existing.password !== form.password) {
      toast.error("Invalid credentials.");
      return;
    }
    setSession({ email: existing.email });
    toast.success(`Welcome back, ${existing.name}!`);
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div
        className="hidden lg:flex flex-col justify-between p-12 text-primary-foreground"
        style={{ background: "var(--gradient-hero)" }}
      >
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/15 backdrop-blur">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">Vendora</span>
        </Link>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Smarter markets, stronger councils.</h2>
          <p className="mt-3 text-white/85 max-w-md">
            Manage vendors, stalls and revenue from one beautifully simple dashboard.
          </p>
        </div>
        <p className="text-sm text-white/70">© {new Date().getFullYear()} Vendora</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Building2 className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold">Vendora</span>
            </Link>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            {mode === "login" ? "Welcome back" : "Create admin account"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {mode === "login"
              ? "Sign in to manage your market."
              : "Set up Vendora for your town council in seconds."}
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {mode === "signup" && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="market">Market name</Label>
                  <Input id="market" value={form.marketName} onChange={(e) => setForm({ ...form, marketName: e.target.value })} placeholder="Central Market" />
                </div>
              </>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="admin@council.gov" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>

            <Button type="submit" variant="hero" size="lg" className="w-full">
              {mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground text-center">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                const newMode = mode === "login" ? "signup" : "login";
                setMode(newMode);
                navigate({ to: "/auth", search: { mode: newMode } });
              }}
              className="font-medium text-primary hover:text-primary-glow underline-offset-4 hover:underline"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
