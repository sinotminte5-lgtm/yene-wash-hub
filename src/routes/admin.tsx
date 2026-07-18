import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DashboardShell, EmptyState, Stat, StatusBadge } from "@/components/DashboardShell";
import { totalItems, useStore } from "@/lib/store";
import { Users, Store, Warehouse, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — Yene-Wash" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { session, orders, providers, hubs } = useStore();
  const navigate = useNavigate();

  const revenue = orders
    .filter((o) => o.status === "confirmed")
    .reduce((s, o) => s + o.commission, 0);
  const gmv = orders.reduce((s, o) => s + o.amount, 0);
  const activeOrders = orders.filter(
    (o) => !["confirmed", "cancelled"].includes(o.status),
  ).length;

  if (!session || session.role !== "admin") {
    return (
      <DashboardShell role="admin" title="Admin">
        <EmptyState title="Sign in as admin" body="You need an admin session to view analytics." />
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate({ to: "/auth" })}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Go to sign in
          </button>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell role="admin" title="Admin">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">Marketplace overview</h1>
        <p className="text-sm text-muted-foreground">
          Every provider, hub, and order in one place.
        </p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        <Stat label="Platform revenue" value={`ETB ${revenue}`} sub="Commission from completed" />
        <Stat label="GMV" value={`ETB ${gmv}`} sub="All orders" />
        <Stat label="Active orders" value={String(activeOrders)} />
        <Stat label="Providers" value={String(providers.length)} sub={`${providers.filter((p) => p.available).length} online`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Providers" icon={<Store className="h-5 w-5" />}>
          <ul className="divide-y divide-border text-sm">
            {providers.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.area} · ★ {p.rating}</div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    p.available
                      ? "bg-success/25 text-success-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {p.available ? "Available" : "Offline"}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Hubs" icon={<Warehouse className="h-5 w-5" />}>
          <ul className="divide-y divide-border text-sm">
            {hubs.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium">{h.name}</div>
                  <div className="text-xs text-muted-foreground">{h.area}</div>
                </div>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">
                  {orders.filter((o) => o.hubId === h.id).length} orders
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Top customers" icon={<Users className="h-5 w-5" />}>
          {topCustomers(orders).length ? (
            <ul className="divide-y divide-border text-sm">
              {topCustomers(orders).map((c) => (
                <li key={c.name} className="flex items-center justify-between py-2">
                  <div>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.orders} orders</div>
                  </div>
                  <div className="text-sm font-semibold">ETB {c.spent}</div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-6 text-center text-sm text-muted-foreground">No customer activity yet.</div>
          )}
        </Panel>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold">All orders</h2>
        </div>
        {!orders.length ? (
          <EmptyState title="No orders yet" body="Marketplace orders will appear here." />
        ) : (
          <div className="card-elevated overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Order</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Provider</th>
                  <th className="px-4 py-3 text-left">Items</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-medium">{o.id}</td>
                    <td className="px-4 py-3">{o.customerName}</td>
                    <td className="px-4 py-3">{o.providerName ?? "—"}</td>
                    <td className="px-4 py-3">{totalItems(o)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-right">ETB {o.amount}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">ETB {o.commission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

function Panel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card-elevated p-5">
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <h3 className="font-display text-lg font-bold">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function topCustomers(orders: ReturnType<typeof useStore>["orders"]) {
  const map = new Map<string, { name: string; orders: number; spent: number }>();
  for (const o of orders) {
    const cur = map.get(o.customerName) ?? { name: o.customerName, orders: 0, spent: 0 };
    cur.orders++;
    if (o.status === "confirmed") cur.spent += o.amount;
    map.set(o.customerName, cur);
  }
  return [...map.values()].sort((a, b) => b.orders - a.orders).slice(0, 5);
}
