import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { toast } from "sonner";
import { Power } from "lucide-react";
import { DashboardShell, EmptyState, Stat, StatusBadge } from "@/components/DashboardShell";
import {
  setProviderAvailability,
  totalItems,
  updateOrderStatus,
  useStore,
  type OrderStatus,
} from "@/lib/store";

export const Route = createFileRoute("/provider")({
  head: () => ({
    meta: [
      { title: "Provider dashboard — Yene-Wash" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProviderPage,
});

const NEXT: Record<string, OrderStatus | null> = {
  created: "accepted",
  accepted: "washing",
  received_hub: "washing",
  washing: "drying",
  drying: "folding",
  folding: "ready",
  ready: "delivered",
  delivered: null,
  confirmed: null,
  cancelled: null,
};

const NEXT_LABEL: Record<string, string> = {
  created: "Accept order",
  accepted: "Start washing",
  received_hub: "Start washing",
  washing: "Move to drying",
  drying: "Move to folding",
  folding: "Mark ready",
  ready: "Mark delivered",
};

function ProviderPage() {
  const { session, orders, providers } = useStore();
  const navigate = useNavigate();

  // Demo: link provider session to the first provider record
  const provider = providers[0];

  const myOrders = useMemo(
    () => orders.filter((o) => !o.providerId || o.providerId === provider?.id),
    [orders, provider],
  );

  const active = myOrders.filter((o) => !["confirmed", "cancelled"].includes(o.status));
  const earnings = myOrders
    .filter((o) => o.status === "confirmed")
    .reduce((s, o) => s + (o.amount - o.commission), 0);

  if (!session || session.role !== "provider") {
    return (
      <DashboardShell role="provider" title="Provider">
        <EmptyState title="Sign in as a provider" body="You need a provider session to view jobs." />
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
    <DashboardShell role="provider" title="Provider">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">{provider?.name ?? session.name}</h1>
          <p className="text-sm text-muted-foreground">
            {provider?.area} · Capacity {provider?.capacity} items/day · ★ {provider?.rating}
          </p>
        </div>
        {provider && (
          <button
            onClick={() => {
              setProviderAvailability(provider.id, !provider.available);
              toast.success(provider.available ? "You are now offline" : "You are now available");
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold ${
              provider.available
                ? "bg-success text-success-foreground"
                : "bg-secondary text-foreground"
            }`}
          >
            <Power className="h-4 w-4" />
            {provider.available ? "Available" : "Not available"}
          </button>
        )}
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Stat label="Active jobs" value={String(active.length)} />
        <Stat label="Completed" value={String(myOrders.filter((o) => o.status === "confirmed").length)} />
        <Stat label="Total earnings" value={`ETB ${earnings}`} sub="After 15% platform fee" />
      </div>

      <h2 className="mb-3 font-display text-xl font-bold">Job queue</h2>
      {!myOrders.length ? (
        <EmptyState title="No jobs yet" body="Incoming orders will appear here when customers book you." />
      ) : (
        <div className="space-y-3">
          {myOrders.map((o) => {
            const next = NEXT[o.status];
            return (
              <div key={o.id} className="card-elevated p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold">{o.id}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {o.customerName} · {totalItems(o)} items · {o.address}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {o.items.map((it, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium"
                        >
                          {it.qty}× {it.type}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Your payout</div>
                    <div className="font-display text-xl font-bold">
                      ETB {o.amount - o.commission}
                    </div>
                  </div>
                </div>
                {next && (
                  <button
                    onClick={() => {
                      updateOrderStatus(o.id, next);
                      toast.success(`Order ${o.id}: ${next.replace("_", " ")}`);
                    }}
                    className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                  >
                    {NEXT_LABEL[o.status]}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
