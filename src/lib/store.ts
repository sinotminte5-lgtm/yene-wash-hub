import { useSyncExternalStore } from "react";

export type Role = "customer" | "provider" | "hub" | "admin";

export type OrderStatus =
  | "created"
  | "accepted"
  | "received_hub"
  | "washing"
  | "drying"
  | "folding"
  | "ready"
  | "delivered"
  | "confirmed"
  | "cancelled";

export type PickupMode = "drop" | "pickup" | "collect";

export interface Item {
  type: string;
  qty: number;
}

export interface TimelineEntry {
  status: OrderStatus;
  at: number;
  note?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  address: string;
  items: Item[];
  providerId: string | null;
  providerName: string | null;
  hubId: string | null;
  hubName: string | null;
  pickup: PickupMode;
  status: OrderStatus;
  amount: number; // total birr
  commission: number; // platform cut
  createdAt: number;
  timeline: TimelineEntry[];
  hubReceivedQty?: number;
  hubReturnedQty?: number;
}

export interface Provider {
  id: string;
  name: string;
  area: string;
  capacity: number;
  rating: number;
  available: boolean;
}

export interface Hub {
  id: string;
  name: string;
  area: string;
}

export interface Session {
  role: Role;
  id: string;
  name: string;
}

interface State {
  session: Session | null;
  orders: Order[];
  providers: Provider[];
  hubs: Hub[];
}

const SEED_PROVIDERS: Provider[] = [
  { id: "p1", name: "Sunshine Laundry", area: "Bole", capacity: 80, rating: 4.8, available: true },
  { id: "p2", name: "Crystal Clean Co.", area: "Kazanchis", capacity: 120, rating: 4.6, available: true },
  { id: "p3", name: "Addis Wash Hub", area: "Piassa", capacity: 60, rating: 4.4, available: false },
  { id: "p4", name: "Fresh Fold Express", area: "CMC", capacity: 100, rating: 4.9, available: true },
];

const SEED_HUBS: Hub[] = [
  { id: "h1", name: "Bole Hub", area: "Bole" },
  { id: "h2", name: "Kazanchis Hub", area: "Kazanchis" },
  { id: "h3", name: "Piassa Hub", area: "Piassa" },
];

const KEY = "yenewash_state_v1";

function loadState(): State {
  if (typeof window === "undefined") {
    return { session: null, orders: [], providers: SEED_PROVIDERS, hubs: SEED_HUBS };
  }
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      // Always refresh providers/hubs from seed to include new fields
      return {
        ...parsed,
        providers: parsed.providers?.length ? parsed.providers : SEED_PROVIDERS,
        hubs: parsed.hubs?.length ? parsed.hubs : SEED_HUBS,
      };
    }
  } catch {
    /* ignore */
  }
  return { session: null, orders: [], providers: SEED_PROVIDERS, hubs: SEED_HUBS };
}

let state: State = loadState();
const listeners = new Set<() => void>();

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

function emit() {
  persist();
  listeners.forEach((l) => l());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => state;

export function useStore(): State {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/* ------------------------- actions ------------------------- */

export function signIn(role: Role, name: string) {
  state = {
    ...state,
    session: {
      role,
      name: name || defaultName(role),
      id: `${role}-${Math.random().toString(36).slice(2, 8)}`,
    },
  };
  emit();
}

export function signOut() {
  state = { ...state, session: null };
  emit();
}

function defaultName(role: Role) {
  return role === "customer"
    ? "Guest Customer"
    : role === "provider"
      ? "Sunshine Laundry"
      : role === "hub"
        ? "Bole Hub"
        : "Platform Admin";
}

const PRICES: Record<string, number> = {
  Shirt: 40,
  Pants: 55,
  Jacket: 120,
  Dress: 90,
  Bedsheet: 130,
  Towel: 35,
  Suit: 200,
};

export const CLOTH_TYPES = Object.keys(PRICES);
export const CLOTH_PRICES = PRICES;

export function priceFor(items: Item[]) {
  const subtotal = items.reduce((s, i) => s + (PRICES[i.type] ?? 50) * i.qty, 0);
  const commission = Math.round(subtotal * 0.15);
  return { subtotal, commission, providerPayout: subtotal - commission };
}

export function createOrder(input: {
  items: Item[];
  address: string;
  pickup: PickupMode;
  providerId: string;
  hubId: string | null;
}) {
  const s = state.session;
  if (!s || s.role !== "customer") throw new Error("Not signed in as customer");
  const provider = state.providers.find((p) => p.id === input.providerId);
  const hub = input.hubId ? state.hubs.find((h) => h.id === input.hubId) : null;
  const { subtotal, commission } = priceFor(input.items);
  const order: Order = {
    id: `YW-${Date.now().toString().slice(-6)}`,
    customerId: s.id,
    customerName: s.name,
    address: input.address,
    items: input.items,
    providerId: provider?.id ?? null,
    providerName: provider?.name ?? null,
    hubId: hub?.id ?? null,
    hubName: hub?.name ?? null,
    pickup: input.pickup,
    status: "created",
    amount: subtotal,
    commission,
    createdAt: Date.now(),
    timeline: [{ status: "created", at: Date.now(), note: "Order placed. Payment held in escrow." }],
  };
  state = { ...state, orders: [order, ...state.orders] };
  emit();
  return order;
}

export function updateOrderStatus(id: string, status: OrderStatus, note?: string) {
  state = {
    ...state,
    orders: state.orders.map((o) =>
      o.id === id
        ? { ...o, status, timeline: [...o.timeline, { status, at: Date.now(), note }] }
        : o,
    ),
  };
  emit();
}

export function hubVerifyReceive(id: string, qty: number) {
  state = {
    ...state,
    orders: state.orders.map((o) =>
      o.id === id
        ? {
            ...o,
            hubReceivedQty: qty,
            status: "received_hub",
            timeline: [
              ...o.timeline,
              { status: "received_hub", at: Date.now(), note: `Hub received ${qty} items` },
            ],
          }
        : o,
    ),
  };
  emit();
}

export function hubVerifyReturn(id: string, qty: number) {
  state = {
    ...state,
    orders: state.orders.map((o) =>
      o.id === id
        ? {
            ...o,
            hubReturnedQty: qty,
            status: "delivered",
            timeline: [
              ...o.timeline,
              {
                status: "delivered",
                at: Date.now(),
                note: `Hub verified return: ${qty} items. Awaiting customer confirmation.`,
              },
            ],
          }
        : o,
    ),
  };
  emit();
}

export function customerConfirm(id: string) {
  state = {
    ...state,
    orders: state.orders.map((o) =>
      o.id === id
        ? {
            ...o,
            status: "confirmed",
            timeline: [
              ...o.timeline,
              {
                status: "confirmed",
                at: Date.now(),
                note: "Customer confirmed. Payment released to provider.",
              },
            ],
          }
        : o,
    ),
  };
  emit();
}

export function setProviderAvailability(id: string, available: boolean) {
  state = {
    ...state,
    providers: state.providers.map((p) => (p.id === id ? { ...p, available } : p)),
  };
  emit();
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  created: "Placed",
  accepted: "Accepted",
  received_hub: "At hub",
  washing: "Washing",
  drying: "Drying",
  folding: "Folding",
  ready: "Ready",
  delivered: "Delivered",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

export function totalItems(o: Order) {
  return o.items.reduce((s, i) => s + i.qty, 0);
}
