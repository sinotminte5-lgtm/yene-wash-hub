import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, User, Store, Warehouse, ShieldCheck, ArrowLeft } from "lucide-react";
import { signIn, type Role } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Yene-Wash" },
      { name: "description", content: "Sign in as a customer, provider, hub, or admin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const ROLES: { role: Role; icon: typeof User; title: string; desc: string; to: string }[] = [
  { role: "customer", icon: User, title: "Customer", desc: "Book a wash and track your order.", to: "/customer" },
  { role: "provider", icon: Store, title: "Provider", desc: "Accept orders and manage jobs.", to: "/provider" },
  { role: "hub", icon: Warehouse, title: "Hub", desc: "Verify handovers and quantities.", to: "/hub" },
  { role: "admin", icon: ShieldCheck, title: "Admin", desc: "Oversee the whole marketplace.", to: "/admin" },
];

function AuthPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");

  const handleSelect = (role: Role, to: string) => {
    signIn(role, name.trim());
    toast.success(`Signed in as ${role}`);
    navigate({ to });
  };

  return (
    <div className="min-h-screen bg-mesh">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
        <div className="mt-8 mb-10 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold">Welcome to Yene-Wash</div>
            <div className="text-sm text-muted-foreground">Choose how you'd like to enter the marketplace.</div>
          </div>
        </div>

        <div className="card-elevated mb-6 p-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Display name (optional)
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Selam T."
            className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {ROLES.map((r) => (
            <button
              key={r.role}
              onClick={() => handleSelect(r.role, r.to)}
              className="card-elevated group flex items-start gap-4 p-6 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <r.icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="text-lg font-bold">{r.title}</div>
                <div className="mt-1 text-sm text-muted-foreground">{r.desc}</div>
                <div className="mt-3 text-xs font-semibold text-primary">Continue as {r.title.toLowerCase()} →</div>
              </div>
            </button>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Demo mode — sessions are stored locally in your browser. No real authentication yet.
        </p>
      </div>
    </div>
  );
}
