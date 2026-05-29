import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Clock, Package, BarChart3, Hammer } from "lucide-react";
import { jobPath } from "@job/paths";
import { cn } from "@job/lib/utils";

const nav: Array<{ to: "/" | "/time" | "/materials" | "/reports"; label: string; icon: typeof LayoutDashboard; exact?: boolean }> = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/time", label: "Time", icon: Clock },
  { to: "/materials", label: "Materials", icon: Package },
  { to: "/reports", label: "Reports", icon: BarChart3 },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-sidebar-accent/60 transition-colors",
    isActive && "bg-sidebar-accent text-white",
  );

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex flex-col items-center gap-1 text-[10px] opacity-70",
    isActive && "text-white opacity-100",
  );

export function AppShell() {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden md:flex w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <div className="px-5 py-5 flex items-center gap-2 border-b border-sidebar-border">
          <div className="size-9 rounded-lg bg-primary flex items-center justify-center">
            <Hammer className="size-5 text-primary-foreground" />
          </div>
          <div>
            <div className="font-semibold tracking-tight">JobMargin</div>
            <div className="text-xs opacity-60">Workshop profit tracker</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={jobPath(n.to)} end={n.exact} className={linkClass}>
              <n.icon className="size-4" />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 text-xs opacity-50">v1.0 · demo data</div>
      </aside>

      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-sidebar text-sidebar-foreground border-t border-sidebar-border flex justify-around py-2">
        {nav.map((n) => (
          <NavLink key={n.to} to={jobPath(n.to)} end={n.exact} className={mobileLinkClass}>
            <n.icon className="size-5" />
            {n.label}
          </NavLink>
        ))}
      </div>

      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}
