import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Sparkles,
  Truck,
  Package,
  Users,
  Building2,
  Wallet,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Yene-Wash — Your Trusted Digital Laundry Marketplace" },
      {
        name: "description",
        content:
          "Book verified laundry providers with escrow-secured payments and hub-verified handover. Yene-Wash is the marketplace layer for laundry.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-mesh">
      <Header />
      <Hero />
      <TrustBar />
      <HowItWorks />
      <Roles />
      <Escrow />
      <Packages />
      <FooterCTA />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="font-display text-lg font-bold tracking-tight">Yene-Wash</div>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#how" className="transition-colors hover:text-foreground">How it works</a>
          <a href="#roles" className="transition-colors hover:text-foreground">For providers</a>
          <a href="#escrow" className="transition-colors hover:text-foreground">Payments</a>
          <a href="#packages" className="transition-colors hover:text-foreground">Packages</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/auth"
            className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Sign in
          </Link>
          <Link
            to="/auth"
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative mx-auto max-w-7xl px-6 pt-20 pb-24 md:pt-28">
      <div className="grid gap-14 md:grid-cols-2 md:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Marketplace • Escrow-secured • Hub verified
          </div>
          <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight text-foreground md:text-6xl">
            Your trusted digital{" "}
            <span className="bg-gradient-to-r from-primary via-brand to-primary bg-clip-text text-transparent">
              laundry marketplace
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Yene-Wash connects you with verified laundry providers. Every order is protected by
            escrow — payment only releases after your clothes are returned and confirmed.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5"
            >
              Book a wash <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
            >
              List your laundry business
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand" /> Verified providers</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand" /> Escrow payments</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand" /> Hub-verified handover</div>
          </div>
        </div>

        <div className="relative">
          <div className="card-elevated relative overflow-hidden p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm font-semibold text-foreground">Order #YW-4821</div>
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-foreground">
                Escrow held
              </span>
            </div>
            <div className="space-y-3 text-sm">
              <StepRow done label="Order placed" note="Payment secured in escrow" />
              <StepRow done label="Provider accepted" note="Sunshine Laundry, Bole" />
              <StepRow done label="Hub verified received" note="10 shirts • 5 pants" />
              <StepRow active label="Washing & drying" note="Est. return in 6h" />
              <StepRow label="Delivered & confirmed" note="Payment released" />
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-secondary p-4">
              <div>
                <div className="text-xs text-muted-foreground">Total held</div>
                <div className="text-xl font-bold text-foreground">ETB 940</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Platform fee</div>
                <div className="text-sm font-semibold text-foreground">15%</div>
              </div>
            </div>
          </div>
          <div className="absolute -right-6 -top-6 hidden h-24 w-24 rounded-3xl bg-brand/20 blur-2xl md:block" />
          <div className="absolute -bottom-8 -left-6 hidden h-32 w-32 rounded-3xl bg-primary/10 blur-2xl md:block" />
        </div>
      </div>
    </section>
  );
}

function StepRow({ label, note, done, active }: { label: string; note: string; done?: boolean; active?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`mt-0.5 grid h-6 w-6 place-items-center rounded-full ${
          done ? "bg-brand text-brand-foreground" : active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
        }`}
      >
        {done ? <CheckCircle2 className="h-4 w-4" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      </div>
      <div className="flex-1">
        <div className="text-sm font-semibold text-foreground">{label}</div>
        <div className="text-xs text-muted-foreground">{note}</div>
      </div>
    </div>
  );
}

function TrustBar() {
  const stats = [
    { k: "Verified providers", v: "120+" },
    { k: "Cities served", v: "6" },
    { k: "Avg turnaround", v: "24h" },
    { k: "Platform commission", v: "15%" },
  ];
  return (
    <section className="border-y border-border/60 bg-card/50">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.k}>
            <div className="font-display text-2xl font-bold text-foreground">{s.v}</div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.k}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: Package, title: "Place your order", body: "Pick items, quantity, and pickup mode. Pay upfront to secure your slot." },
    { icon: Truck, title: "Hub verifies items", body: "Drop-off or pickup routes through a Yene-Wash hub that counts and inspects." },
    { icon: Sparkles, title: "Provider washes & folds", body: "A verified provider processes your clothes to platform quality standards." },
    { icon: ShieldCheck, title: "You confirm → payment releases", body: "Escrow releases funds to the provider only after you approve the return." },
  ];
  return (
    <section id="how" className="mx-auto max-w-7xl px-6 py-24">
      <div className="mb-14 max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-widest text-brand">How it works</div>
        <h2 className="mt-2 text-4xl font-bold tracking-tight">Four steps, zero surprises.</h2>
        <p className="mt-3 text-muted-foreground">
          A marketplace where every handover is verified and every payment is held safely until the
          job is done right.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {steps.map((s, i) => (
          <div key={s.title} className="card-elevated p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand-foreground">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="text-xs font-semibold text-muted-foreground">Step {i + 1}</div>
            </div>
            <div className="text-lg font-semibold text-foreground">{s.title}</div>
            <div className="mt-2 text-sm text-muted-foreground">{s.body}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Roles() {
  const roles = [
    {
      icon: Users,
      title: "For customers",
      body: "Book verified washing, drying and folding. Track every step. Only pay when clothes return.",
      cta: "Book a wash",
    },
    {
      icon: Building2,
      title: "For laundry providers",
      body: "Fill machines with paying orders from our network. We handle bookings, verification and payouts.",
      cta: "List your business",
    },
    {
      icon: ShieldCheck,
      title: "For hubs",
      body: "Operate a Yene-Wash hub. Verify quantity in and out, and earn per verified handover.",
      cta: "Become a hub",
    },
  ];
  return (
    <section id="roles" className="border-y border-border/60 bg-secondary/40">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-brand">A marketplace for everyone</div>
          <h2 className="mt-2 text-4xl font-bold tracking-tight">Built like Uber & Airbnb — for laundry.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {roles.map((r) => (
            <div key={r.title} className="card-elevated flex flex-col p-8">
              <div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <r.icon className="h-6 w-6" />
              </div>
              <div className="text-2xl font-bold">{r.title}</div>
              <div className="mt-3 flex-1 text-sm text-muted-foreground">{r.body}</div>
              <Link
                to="/auth"
                className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all"
              >
                {r.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Escrow() {
  return (
    <section id="escrow" className="mx-auto max-w-7xl px-6 py-24">
      <div className="grid gap-14 md:grid-cols-2 md:items-center">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-brand">Escrow payments</div>
          <h2 className="mt-2 text-4xl font-bold tracking-tight">
            Money moves only when the clothes come back.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Yene-Wash holds every payment until the hub verifies the returned quantity and the
            customer confirms delivery. No successful return, no payout.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-foreground">
            {[
              "Payment held in escrow at booking",
              "Hub verifies received & returned items",
              "Customer confirms — payout released",
              "15% platform commission, transparent to all parties",
            ].map((l) => (
              <li key={l} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-brand" />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-elevated p-8">
          <div className="mb-6 flex items-center gap-3">
            <Wallet className="h-6 w-6 text-brand" />
            <div className="font-semibold">Escrow flow</div>
          </div>
          <div className="space-y-3">
            {[
              ["01", "Customer pays", "Platform holds funds"],
              ["02", "Provider services", "Hub verifies quantity"],
              ["03", "Customer confirms", "Payout released, minus commission"],
            ].map(([n, t, s]) => (
              <div key={n} className="flex items-start gap-4 rounded-xl bg-secondary p-4">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                  {n}
                </div>
                <div>
                  <div className="font-semibold">{t}</div>
                  <div className="text-sm text-muted-foreground">{s}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Packages() {
  const packs = [
    { name: "Standard", desc: "For individuals", price: "Pay per order", features: ["Single orders", "Any provider", "Standard turnaround"] },
    { name: "Family", desc: "For households", price: "ETB 2,400/mo", features: ["Up to 60 items/mo", "Priority slots", "Free pickup"], featured: true },
    { name: "Premium", desc: "Faster service", price: "ETB 3,900/mo", features: ["Same-day turnaround", "Top-rated providers", "Concierge support"] },
    { name: "Business", desc: "Hotels & restaurants", price: "Custom", features: ["Dedicated capacity", "SLA guarantees", "Monthly invoicing"] },
  ];
  return (
    <section id="packages" className="border-t border-border/60 bg-secondary/40">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-brand">Packages</div>
          <h2 className="mt-2 text-4xl font-bold tracking-tight">Flexible plans, from single wash to business fleets.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {packs.map((p) => (
            <div
              key={p.name}
              className={`card-elevated flex flex-col p-6 ${p.featured ? "ring-2 ring-brand" : ""}`}
            >
              {p.featured && (
                <div className="mb-3 inline-flex w-fit rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-brand-foreground">
                  Most popular
                </div>
              )}
              <div className="text-lg font-bold">{p.name}</div>
              <div className="text-xs text-muted-foreground">{p.desc}</div>
              <div className="mt-3 font-display text-2xl font-bold">{p.price}</div>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-brand" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FooterCTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="card-elevated relative overflow-hidden bg-primary p-12 text-primary-foreground">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-3xl font-bold">Ready for cleaner, easier laundry days?</h3>
            <p className="mt-2 max-w-xl text-primary-foreground/80">
              Join Yene-Wash as a customer, provider, or hub. Try the full marketplace flow in seconds.
            </p>
          </div>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-xl bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-lg hover:-translate-y-0.5 transition-transform"
          >
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-brand/20 blur-3xl" />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div>© {new Date().getFullYear()} Yene-Wash. All rights reserved.</div>
        <div>Marketplace for laundry. Not a laundry operator.</div>
      </div>
    </section>
  );
}
