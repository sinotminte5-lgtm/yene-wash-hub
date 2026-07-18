import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ClipboardCheck, PackageCheck } from "lucide-react";
import { DashboardShell, EmptyState, Stat, StatusBadge } from "@/components/DashboardShell";
import { hubVerifyReceive, hubVerifyReturn, totalItems, useStore } from "@/lib/store";

export const Route = createFileRoute("/hub")({
  head: () => ({
    meta: [
      { title: "Hub dashboard — Yene-Wash" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HubPage,
});

function HubPage() {
  const { session, orders, hubs } = useStore();
  const navigate = useNavigate();
  const hub = hubs[0];

  const hubOrders = orders.filter((o) => o.hubId === hub?.id);
  const inbound = hubOrders.filter((o) => ["created", "accepted"].includes(o.status));
  const returning = hubOrders.filter((o) => o.status === "ready");
  const done = hubOrders.filter((o) => o.status === "confirmed");

  if (!session || session.role !== "hub") {
    return (
      <DashboardShell role="hub" title="Hub">
        <EmptyState title="Sign in as a hub" body="You need a hub session to verify orders." />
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
    <DashboardShell role="hub" title="Hub">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">{hub?.name ?? session.name}</h1>
        <p className="text-sm text-muted-foreground">Verify quantities received and returned.</p>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Stat label="Awaiting inbound" value={String(inbound.length)} />
        <Stat label="Awaiting return verification" value={String(returning.length)} />
        <Stat label="Completed handovers" value={String(done.length)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section
          title="Verify incoming clothes"
          icon={<ClipboardCheck className="h-5 w-5" />}
          orders={inbound}
          action="receive"
        />
        <Section
          title="Verify returning clothes"
          icon={<PackageCheck className="h-5 w-5" />}
          orders={returning}
          action="return"
        />
      </div>
    </DashboardShell>
  );
}

function Section({
  title,
  icon,
  orders,
  action,
}: {
  title: string;
  icon: React.ReactNode;
  orders: ReturnType<typeof useStore>["orders"];
  action: "receive" | "return";
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <h2 className="font-display text-xl font-bold">{title}</h2>
      </div>
      {!orders.length ? (
        <EmptyState title="Nothing here" body="Orders will show up when routed through this hub." />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <VerifyCard key={o.id} order={o} action={action} />
          ))}
        </div>
      )}
    </div>
  );
}

function VerifyCard({
  order,
  action,
}: {
  order: ReturnType<typeof useStore>["orders"][number];
  action: "receive" | "return";
}) {
  const expected = totalItems(order);
  const [qty, setQty] = useState<number>(expected);

  const submit = () => {
    if (action === "receive") {
      hubVerifyReceive(order.id, qty);
      toast.success(`Received ${qty} items for ${order.id}`);
    } else {
      if (qty !== expected) {
        toast.warning(`Warning: return count (${qty}) does not match expected (${expected}).`);
      }
      hubVerifyReturn(order.id, qty);
      toast.success(`Return verified for ${order.id}`);
    }
  };

  return (
    <div className="card-elevated p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-bold">{order.id}</span>
            <StatusBadge status={order.status} />
          </div>
          <div className="mt-1 text-sm text-muted-foreground">
            {order.customerName} → {order.providerName}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {order.items.map((it, i) => (
              <span key={i} className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">
                {it.qty}× {it.type}
              </span>
            ))}
          </div>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          Expected
          <div className="font-display text-2xl font-bold text-foreground">{expected}</div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <label className="text-sm font-semibold">Verified count</label>
        <input
          type="number"
          min={0}
          value={qty}
          onChange={(e) => setQty(Math.max(0, Number(e.target.value) || 0))}
          className="w-24 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          onClick={submit}
          className="ml-auto rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          {action === "receive" ? "Confirm receipt" : "Confirm return"}
        </button>
      </div>
    </div>
  );
}
