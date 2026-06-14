import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Building2, Users, Store, Wallet, FileBarChart, StickyNote, ShieldCheck, Zap } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vendora — Smart Market Management for Town Councils" },
      { name: "description", content: "Vendora helps town councils register vendors, allocate stalls, track payments, and generate market reports — all in one simple system." },
      { property: "og:title", content: "Vendora — Smart Market Management" },
      { property: "og:description", content: "Digitize vendor management, stall allocation and tax collection for town councils." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Users, title: "Vendor Management", desc: "Register shop & roadside vendors with full profile, product and contact details." },
  { icon: Store, title: "Stall Allocation", desc: "View occupied and available stalls at a glance. Assign in one click." },
  { icon: Wallet, title: "Payment Tracking", desc: "Record daily, weekly and monthly fees. Status updates automatically." },
  { icon: FileBarChart, title: "Smart Reports", desc: "Generate daily, weekly and monthly reports for revenue and stall usage." },
  { icon: StickyNote, title: "Notes", desc: "Document non-payment reasons and special vendor cases." },
  { icon: ShieldCheck, title: "Secure Access", desc: "Admin-only authentication keeps your market data protected." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60 bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Building2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">Vendora</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost"><Link to="/auth">Login</Link></Button>
            <Button asChild variant="accent"><Link to="/auth" search={{ mode: "signup" }}>Sign up</Link></Button>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10 opacity-90"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
        <div className="mx-auto max-w-6xl px-6 py-24 md:py-32 text-primary-foreground">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              <Zap className="h-3.5 w-3.5" /> Smart Market Management System
            </div>
            <h1 className="mt-6 text-4xl md:text-6xl font-bold tracking-tight leading-tight">
              Run your town council market with confidence.
            </h1>
            <p className="mt-5 text-lg md:text-xl text-white/85 max-w-2xl">
              Vendora digitizes vendor registration, stall allocation, and tax
              collection — replacing paper records with clean, reliable insight.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="accent">
                <Link to="/auth" search={{ mode: "signup" }}>Get started free</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                <Link to="/auth">I already have an account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Everything a market needs</h2>
          <p className="mt-3 text-muted-foreground">
            Designed for town council admins. Simple enough for daily use, powerful enough to manage hundreds of vendors.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group rounded-2xl border border-border bg-card p-6 transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-[var(--shadow-elegant)]"
            >
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-lg">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div
          className="relative overflow-hidden rounded-3xl p-10 md:p-14 text-primary-foreground"
          style={{ background: "var(--gradient-primary)" }}
        >
          <div className="absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Ready to modernize your market?</h2>
            <p className="mt-3 text-white/85">
              Create your admin account in under a minute. No installation, no setup.
            </p>
            <div className="mt-6">
              <Button asChild size="lg" variant="accent">
                <Link to="/auth" search={{ mode: "signup" }}>Create admin account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-muted-foreground flex flex-wrap items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Vendora — Smart Market Management.</p>
          <p>Built for town councils.</p>
        </div>
      </footer>
    </div>
  );
}
