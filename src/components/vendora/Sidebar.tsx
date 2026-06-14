import { Link, useRouter, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Users, Store, Wallet, FileBarChart, StickyNote, LogOut, Building2 } from "lucide-react";
import { setSession, getAdmin } from "@/lib/vendora-store";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/dashboard/vendors", label: "Vendors", icon: Users },
  { to: "/dashboard/stalls", label: "Stalls", icon: Store },
  { to: "/dashboard/payments", label: "Payments", icon: Wallet },
  { to: "/dashboard/reports", label: "Reports", icon: FileBarChart },
  { to: "/dashboard/notes", label: "Notes", icon: StickyNote },
] as const;

export function Sidebar() {
  const router = useRouter();
  const navigate = useNavigate();
  const admin = getAdmin();
  const current = router.state.location.pathname;

  const logout = () => {
    setSession(null);
    navigate({ to: "/auth" });
  };

  return (
    <aside className="flex h-screen w-64 flex-col bg-sidebar text-sidebar-foreground sticky top-0">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-sidebar-border">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <p className="font-bold tracking-tight">Vendora</p>
          <p className="text-xs opacity-75">{admin?.marketName ?? "Market"}</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ to, label, icon: Icon }) => {
          const active = to === "/dashboard" ? current === to : current.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "hover:bg-sidebar-accent"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium truncate">{admin?.name}</p>
          <p className="text-xs opacity-70 truncate">{admin?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent"
        >
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </aside>
  );
}
