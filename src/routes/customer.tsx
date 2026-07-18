import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Package, MapPin, Sparkles, ShieldCheck, Trash2, ArrowRight } from "lucide-react";
import { DashboardShell, EmptyState, Stat, StatusBadge } from "@/components/DashboardShell";
import {
  CLOTH_PRICES,
  CLOTH_TYPES,
  customerConfirm,
  createOrder,
  priceFor,
  totalItems,
  useStore,
  type Item,
  type PickupMode,
} from "@/lib/store";

export const Route = createFileRoute("/customer")({
  head: () => ({
    meta: [
      { title: "Customer dashboard — Yene-Wash" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CustomerPage,
});

function CustomerPage() {
  const { session, orders, providers, hubs } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"orders" | "new">("orders");

  const myOrders = useMemo(
    () => orders.filter((o) => !session || o.customerId === session.id),
    [orders, session],
  );

  const spent = myOrders.reduce((s, o) => s + (o.status === "confirmed" ? o.amount : 0), 0);
  const active = myOrders.filter((o) => !["confirmed", "cancelled"].includes(o.status)).length;

  if (!session || session.role !== "customer") {
    return (
      <DashboardShell role="customer" title="Customer">
        <EmptyState
          title="Sign in as a customer"
          body="You need a customer session to place orders."
        />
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
    <DashboardShell role="customer" title="Customer">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Welcome back, {session.name.split(" ")[0]}</h1>
          <p className="text-sm text-muted-foreground">Book a wash and track it end-to-end.</p>
        </div>
        <button
          onClick={() => setTab("new")}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:-translate-y-0.5 transition-transform"
        >
          <Plus className="h-4 w-4" /> New order
        </button>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Stat label="Active orders" value={String(active)} />
        <Stat label="Total orders" value={String(myOrders.length)} />
        <Stat label="Total spent" value={`ETB ${spent}`} sub="Confirmed orders only" />
      </div>

      <div className="mb-4 inline-flex rounded-xl bg-secondary p-1">
        {(["orders", "new"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
              tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            {t === "orders" ? "My orders" : "Book a wash"}
          </button>
        ))}
      </div>

      {tab === "orders" ? (
        <OrdersList orders={myOrders} />
      ) : (
        <NewOrderForm providers={providers} hubs={hubs} onDone={() => setTab("orders")} />
      )}
    </DashboardShell>
  );
}

function OrdersList({ orders }: { orders: ReturnType<typeof useStore>["orders"] }) {
  if (!orders.length) {
    return <EmptyState title="No orders yet" body="Tap 'Book a wash' to place your first order." />;
  }
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o.id} className="card-elevated p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold">{o.id}</span>
                <StatusBadge status={o.status} />
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {totalItems(o)} items • {o.providerName ?? "Provider TBD"} • {o.hubName ?? "No hub"}
              </div>
              <div className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {o.address}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Escrow held</div>
              <div className="font-display text-xl font-bold">ETB {o.amount}</div>
              <div className="text-xs text-muted-foreground">Fee ETB {o.commission}</div>
            </div>
          </div>

          <div className="mt-4 rounded-lg bg-secondary/60 p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Timeline
            </div>
            <ol className="space-y-1.5 text-sm">
              {o.timeline.slice(-4).map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand" />
                  <span className="text-foreground">
                    <span className="font-medium capitalize">{t.status.replace("_", " ")}</span>
                    {t.note && <span className="text-muted-foreground"> — {t.note}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {o.status === "delivered" && (
            <button
              onClick={() => {
                customerConfirm(o.id);
                toast.success("Payment released to provider. Thanks!");
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-success px-4 py-2 text-sm font-semibold text-success-foreground"
            >
              <ShieldCheck className="h-4 w-4" /> Confirm receipt & release payment
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function NewOrderForm({
  providers,
  hubs,
  onDone,
}: {
  providers: ReturnType<typeof useStore>["providers"];
  hubs: ReturnType<typeof useStore>["hubs"];
  onDone: () => void;
}) {
  const [items, setItems] = useState<Item[]>([{ type: "Shirt", qty: 5 }]);
  const [address, setAddress] = useState("");
  const [pickup, setPickup] = useState<PickupMode>("pickup");
  const [providerId, setProviderId] = useState(providers.find((p) => p.available)?.id ?? "");
  const [hubId, setHubId] = useState<string>(hubs[0]?.id ?? "");

  const { subtotal, commission, providerPayout } = priceFor(items);

  const addItem = () => setItems([...items, { type: "Pants", qty: 1 }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, patch: Partial<Item>) =>
    setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  const submit = () => {
    if (!address.trim()) return toast.error("Add a delivery address.");
    if (!providerId) return toast.error("Pick a provider.");
    if (!items.length) return toast.error("Add at least one item.");
    try {
      const o = createOrder({ items, address, pickup, providerId, hubId: hubId || null });
      toast.success(`Order ${o.id} placed. Payment held in escrow.`);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px]">
      <div className="card-elevated p-6">
        <h3 className="mb-4 font-display text-xl font-bold">Book a wash</h3>

        <div className="mb-6">
          <div className="mb-2 text-sm font-semibold">Items</div>
          <div className="space-y-2">
            {items.map((it, i) => (
              <div key={i} className="flex items-center gap-2">
                <select
                  value={it.type}
                  onChange={(e) => updateItem(i, { type: e.target.value })}
                  className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                >
                  {CLOTH_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t} — ETB {CLOTH_PRICES[t]}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={it.qty}
                  onChange={(e) => updateItem(i, { qty: Math.max(1, Number(e.target.value) || 1) })}
                  className="w-24 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  onClick={() => removeItem(i)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-secondary"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={addItem}
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary"
          >
            <Plus className="h-4 w-4" /> Add item
          </button>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold">Delivery / pickup address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Bole, Addis Ababa"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold">Handover method</label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { v: "drop", label: "I drop off" },
                { v: "pickup", label: "Pickup from me" },
                { v: "collect", label: "I collect" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.v}
                onClick={() => setPickup(opt.v)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                  pickup === opt.v
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background text-foreground hover:bg-secondary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold">Provider</label>
            <select
              value={providerId}
              onChange={(e) => setProviderId(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.id} disabled={!p.available}>
                  {p.name} · {p.area} · ★ {p.rating} {p.available ? "" : "(offline)"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold">Hub (optional)</label>
            <select
              value={hubId}
              onChange={(e) => setHubId(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">No hub — direct handover</option>
              {hubs.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} · {h.area}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card-elevated h-fit p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand" />
          <div className="font-display text-lg font-bold">Order summary</div>
        </div>
        <div className="space-y-2 text-sm">
          {items.map((it, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-muted-foreground">
                {it.qty}× {it.type}
              </span>
              <span className="font-medium">ETB {it.qty * (CLOTH_PRICES[it.type] ?? 50)}</span>
            </div>
          ))}
        </div>
        <div className="my-4 h-px bg-border" />
        <div className="space-y-1.5 text-sm">
          <Row label="Subtotal" value={`ETB ${subtotal}`} />
          <Row label="Platform fee (15%)" value={`ETB ${commission}`} muted />
          <Row label="Provider payout" value={`ETB ${providerPayout}`} muted />
        </div>
        <div className="my-4 h-px bg-border" />
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Held in escrow</div>
          <div className="font-display text-2xl font-bold">ETB {subtotal}</div>
        </div>
        <button
          onClick={submit}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:-translate-y-0.5 transition-transform"
        >
          <Package className="h-4 w-4" /> Place order <ArrowRight className="h-4 w-4" />
        </button>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Funds only release after you confirm receipt.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between ${muted ? "text-muted-foreground" : ""}`}>
      <span>{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
