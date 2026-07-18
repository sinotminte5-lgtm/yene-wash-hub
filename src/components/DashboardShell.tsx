import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Sparkles, LogOut } from "lucide-react";
import { signOut, useStore, type Role } from "@/lib/store";
import { toast } from "sonner";
import type { ReactNode } from "react";

interface Props {
  role: Role;
  title: string;
  nav?: { to: string; label: string }[];
  children: ReactNode;
}

export function DashboardShell({ role, title, nav = [], children }: Props) {
  const { session } = useStore();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="font-display text-base font-bold">Yene-Wash</div>
            <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-foreground">
              {title}
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-muted-foreground md:inline">
              {session?.name ?? "Guest"} · <span className="capitalize">{role}</span>
            </span>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
        {nav.length > 0 && (
          <div className="mx-auto flex max-w-7xl gap-1 px-4 pb-1">
            {nav.map((n) => {
              const active = pathname === n.to;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="card-elevated flex flex-col items-center justify-center p-16 text-center">
      <div className="font-display text-lg font-bold text-foreground">{title}</div>
      <div className="mt-2 max-w-md text-sm text-muted-foreground">{body}</div>
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card-elevated p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-3xl font-bold text-foreground">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    created: "bg-secondary text-foreground",
    accepted: "bg-brand-soft text-brand-foreground",
    received_hub: "bg-brand-soft text-brand-foreground",
    washing: "bg-blue-100 text-blue-900",
    drying: "bg-blue-100 text-blue-900",
    folding: "bg-blue-100 text-blue-900",
    ready: "bg-warning/30 text-warning-foreground",
    delivered: "bg-warning/30 text-warning-foreground",
    confirmed: "bg-success/25 text-success-foreground",
    cancelled: "bg-destructive/20 text-destructive",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${map[status] ?? "bg-secondary text-foreground"}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
