import { Link, Outlet, useLocation } from "react-router-dom";
import { barberPath, barberRelativePath } from "@barber/paths";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ScanLine,
  CalendarDays,
  CreditCard,
  Scissors,
  Crown,
  BarChart3,
  Settings,
  Bell,
  Moon,
  Sun,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Toaster } from "@barber/components/ui/sonner";
import { Button } from "@barber/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@barber/components/ui/popover";
import { useApp } from "@barber/context/AppContext";
import { CommandPalette } from "@barber/components/CommandPalette";
import { cn } from "@barber/lib/utils";

const nav: { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/members", label: "Members", icon: Users },
  { to: "/members/new", label: "Add Member", icon: UserPlus },
  { to: "/checkin", label: "Check-In", icon: ScanLine },
  { to: "/visits", label: "Visits", icon: CalendarDays },
  { to: "/payments", label: "Payments", icon: CreditCard },
  { to: "/barbers", label: "Barbers", icon: Scissors },
  { to: "/tiers", label: "Tiers", icon: Crown },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.getElementById("demo-root");
    if (!root) return;
    if (dark) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [dark]);
  return [dark, setDark] as const;
}

export function Layout() {
  const { settings, members, payments } = useApp();
  const [dark, setDark] = useDarkMode();
  const { pathname } = useLocation();
  const relativePath = barberRelativePath(pathname);

  const failedCount = payments.filter((p) => p.status === "failed" && !p.resolved).length;
  const usedUpCount = members.filter(
    (m) => m.status === "active" && m.remainingVisits === 0
  ).length;
  const alertsCount = failedCount + usedUpCount;

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-sidebar text-sidebar-foreground">
        <div className="px-5 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center font-bold">
              S
            </div>
            <div>
              <div className="text-sm font-semibold leading-tight">SharpTrack</div>
              <div className="text-[11px] text-muted-foreground">{settings.shopName}</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {nav.map((item) => {
            const active = item.exact
              ? relativePath === item.to : relativePath === item.to || relativePath.startsWith(item.to + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={barberPath(item.to)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-3 text-[11px] text-muted-foreground border-t border-sidebar-border">
          v1.0 · Demo data
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border flex items-center px-4 gap-3 bg-background/80 backdrop-blur sticky top-0 z-30">
          <div className="md:hidden font-semibold">SharpTrack</div>
          <div className="hidden md:flex items-center gap-2 text-sm font-medium">
            {settings.shopName}
          </div>
          <button
            onClick={() => {
              const e = new KeyboardEvent("keydown", { key: "k", metaKey: true });
              window.dispatchEvent(e);
            }}
            className="ml-auto hidden sm:flex items-center gap-2 text-xs text-muted-foreground border border-border rounded-md px-3 py-1.5 hover:bg-accent transition"
          >
            <Search className="h-3.5 w-3.5" />
            Search members
            <kbd className="ml-2 text-[10px] bg-muted px-1.5 py-0.5 rounded">⌘K</kbd>
          </button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDark(!dark)}
            className="ml-auto sm:ml-0"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                <Bell className="h-4 w-4" />
                {alertsCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] grid place-items-center">
                    {alertsCount}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80">
              <div className="text-sm font-medium mb-2">Alerts</div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Failed payments</span>
                  <span className="font-semibold">{failedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Members at 0 visits</span>
                  <span className="font-semibold">{usedUpCount}</span>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <CommandPalette />
      <Toaster richColors closeButton />
    </div>
  );
}
