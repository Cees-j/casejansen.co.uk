import { useMemo, useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Checkbox } from "./ui/checkbox";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { toast, Toaster } from "sonner";
import {
  Fence,
  Grid3x3,
  Sprout,
  Car,
  Trash2,
  CheckCircle2,
  Sparkles,
  Mail,
  Inbox,
  MapPin,
  ShieldCheck,
  Leaf,
} from "lucide-react";

type JobType = "fence" | "patio" | "lawn" | "driveway" | "clearance";
type Access = "easy" | "moderate" | "difficult";

const JOB_META: Record<
  JobType,
  { label: string; icon: typeof Fence; unit: string; base: number; helper: string }
> = {
  fence: { label: "Fence installation", icon: Fence, unit: "panel", base: 320, helper: "Per panel installed" },
  patio: { label: "Patio / paving", icon: Grid3x3, unit: "m²", base: 85, helper: "Per square metre" },
  lawn: { label: "Lawn turfing", icon: Sprout, unit: "m²", base: 18, helper: "Per square metre" },
  driveway: { label: "Driveway (gravel)", icon: Car, unit: "m²", base: 45, helper: "Per square metre" },
  clearance: { label: "Garden clearance", icon: Trash2, unit: "session", base: 350, helper: "Half or full day" },
};

const ACCESS_META: Record<Access, { label: string; mult: number; desc: string }> = {
  easy: { label: "Easy", mult: 1.0, desc: "Wide gate, flat ground" },
  moderate: { label: "Moderate", mult: 1.15, desc: "Narrow gate, some steps" },
  difficult: { label: "Difficult", mult: 1.35, desc: "Sloped or tight access - labour increases" },
};

const fmtGBP = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);

const round50 = (n: number) => Math.round(n / 50) * 50;

const DEMO_CONTACT = {
  name: "Jane Smith",
  email: "jane@example.co.uk",
  phone: "07700 900000",
  postcode: "SW1A 1AA",
} as const;

type ContactDetails = {
  name: string;
  email: string;
  phone: string;
  postcode: string;
};

export function QuoteCalculator() {
  const [jobType, setJobType] = useState<JobType>("fence");
  const [panels, setPanels] = useState(6);
  const [area, setArea] = useState(30);
  const [clearanceDay, setClearanceDay] = useState<"half" | "full">("half");
  const [access, setAccess] = useState<Access>("easy");
  const [removeOld, setRemoveOld] = useState(false);
  const [skip, setSkip] = useState(false);
  const [premiumPosts, setPremiumPosts] = useState(false);
  const [edging, setEdging] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postcode, setPostcode] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [submittedContact, setSubmittedContact] = useState<ContactDetails | null>(null);
  const [showEmail, setShowEmail] = useState(false);
  const [ownerOpen, setOwnerOpen] = useState(false);

  const breakdown = useMemo(() => {
    let baseTotal = 0;
    let sizeLabel = "";
    if (jobType === "fence") {
      baseTotal = JOB_META.fence.base * panels;
      sizeLabel = `${panels} panels`;
    } else if (jobType === "clearance") {
      baseTotal = clearanceDay === "half" ? 350 : 650;
      sizeLabel = clearanceDay === "half" ? "Half day" : "Full day";
    } else {
      baseTotal = JOB_META[jobType].base * area;
      sizeLabel = `${area} m²`;
    }

    const mult = ACCESS_META[access].mult;
    const accessAdj = baseTotal * (mult - 1);

    const addons: { label: string; amount: number }[] = [];
    if (removeOld) addons.push({ label: "Remove old fence / debris", amount: 180 });
    if (skip) addons.push({ label: "Skip & waste disposal", amount: 220 });
    if (jobType === "fence" && premiumPosts)
      addons.push({ label: "Premium concrete slotted posts", amount: 12 * panels });
    if (edging) addons.push({ label: "Edging / finishing", amount: 140 });

    const addonTotal = addons.reduce((s, a) => s + a.amount, 0);
    const subtotal = baseTotal + accessAdj + addonTotal;
    const low = round50(subtotal * 0.95);
    const high = round50(subtotal * 1.1);

    return { baseTotal, sizeLabel, accessAdj, addons, addonTotal, subtotal, low, high };
  }, [jobType, panels, area, clearanceDay, access, removeOld, skip, premiumPosts, edging]);

  const loadSample = () => {
    setJobType("fence");
    setPanels(6);
    setAccess("easy");
    setRemoveOld(false);
    setSkip(false);
    setPremiumPosts(false);
    setEdging(false);
    toast.success("Sample loaded - 6-panel fence, easy access");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const contact = {
      name: name.trim() || DEMO_CONTACT.name,
      email: email.trim() || DEMO_CONTACT.email,
      phone: phone.trim() || DEMO_CONTACT.phone,
      postcode: postcode.trim() || DEMO_CONTACT.postcode,
    };
    setName(contact.name);
    setEmail(contact.email);
    setPhone(contact.phone);
    setPostcode(contact.postcode);
    setSubmittedContact(contact);
    setSubmitted(true);
    setShowEmail(false);
    setOwnerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setSubmitted(false);
    setSubmittedContact(null);
    setShowEmail(false);
    setOwnerOpen(false);
    setName("");
    setEmail("");
    setPhone("");
    setPostcode("");
  };

  if (submitted && submittedContact) {
    return (
      <SuccessScreen
        name={submittedContact.name}
        email={submittedContact.email}
        phone={submittedContact.phone}
        postcode={submittedContact.postcode}
        jobLabel={JOB_META[jobType].label}
        sizeLabel={breakdown.sizeLabel}
        access={ACCESS_META[access].label}
        addons={breakdown.addons}
        low={breakdown.low}
        high={breakdown.high}
        onReset={reset}
        showEmail={showEmail}
        setShowEmail={setShowEmail}
        ownerOpen={ownerOpen}
        setOwnerOpen={setOwnerOpen}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" richColors />
      <DemoBanner />
      <Hero onSample={loadSample} />

      <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 md:pt-10 lg:grid lg:grid-cols-[1fr_380px] lg:gap-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Job type */}
          <Section title="1. What's the job?" subtitle="Pick the closest match">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(Object.keys(JOB_META) as JobType[]).map((k) => {
                const m = JOB_META[k];
                const Icon = m.icon;
                const active = jobType === k;
                return (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setJobType(k)}
                    className={`group relative flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition-all ${
                      active
                        ? "border-primary bg-primary/5 shadow-[var(--shadow-card)]"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{m.label}</div>
                      <div className="text-xs text-muted-foreground">
                        from {fmtGBP(m.base)}/{m.unit}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Section>

          {/* Size */}
          <Section title="2. How big is the job?" subtitle={JOB_META[jobType].helper}>
            {jobType === "fence" && (
              <SliderRow
                value={panels}
                onChange={setPanels}
                min={1}
                max={20}
                step={1}
                unit="panels"
              />
            )}
            {(jobType === "patio" || jobType === "lawn" || jobType === "driveway") && (
              <SliderRow value={area} onChange={setArea} min={10} max={100} step={1} unit="m²" />
            )}
            {jobType === "clearance" && (
              <RadioGroup
                value={clearanceDay}
                onValueChange={(v) => setClearanceDay(v as "half" | "full")}
                className="grid grid-cols-2 gap-3"
              >
                {(["half", "full"] as const).map((v) => (
                  <Label
                    key={v}
                    htmlFor={`day-${v}`}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all ${
                      clearanceDay === v ? "border-primary bg-primary/5" : "border-border bg-card"
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{v === "half" ? "Half day" : "Full day"}</div>
                      <div className="text-xs text-muted-foreground">
                        {fmtGBP(v === "half" ? 350 : 650)}
                      </div>
                    </div>
                    <RadioGroupItem id={`day-${v}`} value={v} />
                  </Label>
                ))}
              </RadioGroup>
            )}
          </Section>

          {/* Access */}
          <Section title="3. How's the access?" subtitle="Affects labour time">
            <RadioGroup
              value={access}
              onValueChange={(v) => setAccess(v as Access)}
              className="grid gap-3 sm:grid-cols-3"
            >
              {(Object.keys(ACCESS_META) as Access[]).map((k) => {
                const m = ACCESS_META[k];
                const active = access === k;
                return (
                  <Label
                    key={k}
                    htmlFor={`acc-${k}`}
                    className={`flex cursor-pointer flex-col gap-1 rounded-xl border-2 p-4 transition-all ${
                      active ? "border-primary bg-primary/5" : "border-border bg-card"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{m.label}</span>
                      <RadioGroupItem id={`acc-${k}`} value={k} />
                    </div>
                    <span className="text-xs text-muted-foreground">{m.desc}</span>
                    <span className="text-xs font-medium text-primary">×{m.mult.toFixed(2)}</span>
                  </Label>
                );
              })}
            </RadioGroup>
          </Section>

          {/* Add-ons */}
          <Section title="4. Any extras?" subtitle="Optional">
            <div className="grid gap-2 sm:grid-cols-2">
              <AddonRow checked={removeOld} onChange={setRemoveOld} label="Remove old fence / debris" price="+£180" />
              <AddonRow checked={skip} onChange={setSkip} label="Skip & waste disposal" price="+£220" />
              {jobType === "fence" && (
                <AddonRow
                  checked={premiumPosts}
                  onChange={setPremiumPosts}
                  label="Premium concrete slotted posts"
                  price="+£12/panel"
                />
              )}
              <AddonRow checked={edging} onChange={setEdging} label="Edging / finishing" price="+£140" />
            </div>
          </Section>

          {/* Contact */}
          <Section title="5. Your details" subtitle="We'll email your ballpark quote">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name" value={name} onChange={setName} placeholder={DEMO_CONTACT.name} />
              <Field label="Email" value={email} onChange={setEmail} placeholder={DEMO_CONTACT.email} type="email" />
              <Field label="Phone" value={phone} onChange={setPhone} placeholder={DEMO_CONTACT.phone} />
              <Field label="Postcode" value={postcode} onChange={setPostcode} placeholder={DEMO_CONTACT.postcode} />
            </div>
            {postcode && (
              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                Site visit to confirm - prices vary by location.
              </p>
            )}
          </Section>

          <Button
            type="submit"
            size="lg"
            className="h-14 w-full text-base font-semibold shadow-[var(--shadow-elevated)]"
          >
            <Mail className="mr-2 h-5 w-5" />
            Email my ballpark quote
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Free, no obligation. Final price confirmed after a site visit.
          </p>
        </form>

        {/* Sticky summary */}
        <aside className="mt-6 lg:mt-0">
          <div className="lg:sticky lg:top-6">
            <EstimateCard breakdown={breakdown} jobLabel={JOB_META[jobType].label} access={ACCESS_META[access].label} />
          </div>
        </aside>
      </main>

      {/* Mobile sticky bar */}
      <MobileStickyBar low={breakdown.low} high={breakdown.high} />
    </div>
  );
}

function DemoBanner() {
  return (
    <div className="bg-foreground/90 px-4 py-1.5 text-center text-xs font-medium text-background">
      <Sparkles className="mr-1 inline h-3 w-3" />
      Portfolio demo - GreenLine Landscaping
    </div>
  );
}

function Hero({ onSample }: { onSample: () => void }) {
  return (
    <header className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl text-primary-foreground shadow-[var(--shadow-card)]"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Leaf className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">GreenLine Landscaping</div>
            <div className="text-xs text-muted-foreground">Fencing · Patios · Lawns · Driveways</div>
          </div>
        </div>

        <h1 className="mt-6 max-w-2xl text-3xl font-bold leading-tight tracking-tight md:text-4xl">
          Get a ballpark estimate in 2 minutes
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">
          Final price confirmed after a free site visit. No pushy sales - just an honest number.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onSample}
            className="bg-card shadow-sm hover:bg-card/80"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Try sample enquiry
          </Button>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Subject to site visit - no obligation
          </div>
        </div>
      </div>
    </header>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="border-border/60 p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </Card>
  );
}

function SliderRow({
  value,
  onChange,
  min,
  max,
  step,
  unit,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  unit: string;
}) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <span className="text-3xl font-bold tabular-nums text-primary">{value}</span>
        <span className="text-sm text-muted-foreground">{unit}</span>
      </div>
      <Slider
        value={[value]}
        onValueChange={(v) => onChange(v[0])}
        min={min}
        max={max}
        step={step}
      />
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </div>
    </div>
  );
}

function AddonRow({
  checked,
  onChange,
  label,
  price,
}: {
  checked: boolean;
  onChange: (b: boolean) => void;
  label: string;
  price: string;
}) {
  return (
    <Label
      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border-2 p-3 transition-all ${
        checked ? "border-primary bg-primary/5" : "border-border bg-card"
      }`}
    >
      <div className="flex items-center gap-3">
        <Checkbox checked={checked} onCheckedChange={(v) => onChange(!!v)} />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <span className="text-sm font-semibold text-primary">{price}</span>
    </Label>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs font-medium">{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

type Breakdown = {
  baseTotal: number;
  sizeLabel: string;
  accessAdj: number;
  addons: { label: string; amount: number }[];
  addonTotal: number;
  subtotal: number;
  low: number;
  high: number;
};

function EstimateCard({
  breakdown,
  jobLabel,
  access,
}: {
  breakdown: Breakdown;
  jobLabel: string;
  access: string;
}) {
  return (
    <Card
      className="overflow-hidden border-primary/20 p-0 shadow-[var(--shadow-elevated)]"
    >
      <div
        className="px-5 pb-5 pt-4 text-primary-foreground"
        style={{ background: "var(--gradient-primary)" }}
      >
        <div className="text-xs font-medium uppercase tracking-wider opacity-90">
          Live ballpark estimate
        </div>
        <div className="mt-1 text-3xl font-bold tabular-nums md:text-4xl">
          {fmtGBP(breakdown.low)} – {fmtGBP(breakdown.high)}
        </div>
        <div className="mt-1 text-xs opacity-90">
          {jobLabel} · {breakdown.sizeLabel} · {access} access
        </div>
      </div>
      <div className="p-5">
        <Accordion type="single" collapsible defaultValue="bd">
          <AccordionItem value="bd" className="border-none">
            <AccordionTrigger className="py-2 text-sm font-semibold">
              See breakdown
            </AccordionTrigger>
            <AccordionContent>
              <dl className="space-y-1.5 text-sm">
                <Row label={`Base (${breakdown.sizeLabel})`} value={fmtGBP(breakdown.baseTotal)} />
                {breakdown.accessAdj > 0 && (
                  <Row label="Access adjustment" value={`+${fmtGBP(breakdown.accessAdj)}`} />
                )}
                {breakdown.addons.map((a) => (
                  <Row key={a.label} label={a.label} value={`+${fmtGBP(a.amount)}`} />
                ))}
                <div className="my-2 border-t" />
                <Row label="Subtotal" value={fmtGBP(breakdown.subtotal)} bold />
              </dl>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <p className="mt-3 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          Ballpark estimate only. Final price confirmed after free site visit.
        </p>
      </div>
    </Card>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 ${bold ? "font-semibold" : ""}`}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function MobileStickyBar({ low, high }: { low: number; high: number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.15)] backdrop-blur lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Ballpark
          </div>
          <div className="text-lg font-bold tabular-nums text-primary">
            {fmtGBP(low)} – {fmtGBP(high)}
          </div>
        </div>
        <a
          href="#submit"
          onClick={(e) => {
            e.preventDefault();
            document.querySelector("form")?.scrollIntoView({ behavior: "smooth", block: "end" });
          }}
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Get quote
        </a>
      </div>
    </div>
  );
}

function SuccessScreen({
  name,
  email,
  phone,
  postcode,
  jobLabel,
  sizeLabel,
  access,
  addons,
  low,
  high,
  onReset,
  showEmail,
  setShowEmail,
  ownerOpen,
  setOwnerOpen,
}: {
  name: string;
  email: string;
  phone: string;
  postcode: string;
  jobLabel: string;
  sizeLabel: string;
  access: string;
  addons: { label: string; amount: number }[];
  low: number;
  high: number;
  onReset: () => void;
  showEmail: boolean;
  setShowEmail: (b: boolean) => void;
  ownerOpen: boolean;
  setOwnerOpen: (b: boolean) => void;
}) {
  const timestamp = new Date().toLocaleString("en-GB");

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" richColors />
      <DemoBanner />

      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-9 w-9 text-primary" />
          </div>
          <h1 className="mt-4 text-2xl font-bold md:text-3xl">Thanks, {name.split(" ")[0]}!</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Your ballpark estimate is on its way to <span className="font-medium">{email}</span>.
          </p>
          <div className="mt-5 rounded-xl bg-primary px-6 py-4 text-primary-foreground shadow-[var(--shadow-elevated)]">
            <div className="text-xs uppercase tracking-wider opacity-90">Your ballpark</div>
            <div className="text-3xl font-bold tabular-nums md:text-4xl">
              {fmtGBP(low)} – {fmtGBP(high)}
            </div>
          </div>
        </div>

        <Card className="mt-8 p-6">
          <h2 className="mb-4 text-base font-semibold">What happens next</h2>
          <ol className="space-y-3">
            {[
              ["We review your enquiry", "Usually within a few hours during working days."],
              ["Free site visit booked", "Mike pops round to measure up and chat through options."],
              ["Confirmed quote in writing", "Fixed price, no surprises. Book in when you're ready."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {i + 1}
                </div>
                <div>
                  <div className="text-sm font-medium">{t}</div>
                  <div className="text-xs text-muted-foreground">{d}</div>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => setShowEmail(true)}>
            <Mail className="mr-2 h-4 w-4" />
            Preview customer email
          </Button>
          <Button variant="secondary" onClick={() => setOwnerOpen(true)}>
            <Inbox className="mr-2 h-4 w-4" />
            Preview owner inbox
          </Button>
        </div>

        <button
          onClick={onReset}
          className="mt-6 w-full text-center text-xs text-muted-foreground underline"
        >
          ← Start a new enquiry
        </button>
      </div>

      {/* Customer email / PDF preview */}
      <Dialog open={showEmail} onOpenChange={setShowEmail}>
        <DialogContent className="max-w-2xl p-0">
          <DialogHeader className="border-b px-6 py-3">
            <DialogTitle className="text-sm font-medium text-muted-foreground">
              Demo: email sent to {email}
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[70vh] overflow-y-auto p-6">
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3 border-b pb-4">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-primary-foreground"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  <Leaf className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold">GreenLine Landscaping</div>
                  <div className="text-xs text-muted-foreground">Your ballpark estimate</div>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <Row label="Name" value={name} />
                <Row label="Postcode" value={postcode} />
                <Row label="Email" value={email} />
                <Row label="Phone" value={phone} />
              </dl>

              <div className="mt-5 rounded-md bg-muted p-4">
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Job summary
                </div>
                <div className="mt-1 text-sm">
                  <strong>{jobLabel}</strong> · {sizeLabel} · {access} access
                </div>
                {addons.length > 0 && (
                  <ul className="mt-2 text-xs text-muted-foreground">
                    {addons.map((a) => (
                      <li key={a.label}>• {a.label}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-5 rounded-md bg-primary p-5 text-primary-foreground">
                <div className="text-xs uppercase tracking-wider opacity-90">Estimated range</div>
                <div className="mt-1 text-3xl font-bold tabular-nums">
                  {fmtGBP(low)} – {fmtGBP(high)}
                </div>
              </div>

              <div className="mt-5 rounded-md border border-accent/40 bg-accent/10 p-4 text-xs">
                <strong>Important:</strong> This is a ballpark estimate based on the information
                provided. Final price will be confirmed after a site visit. Typical adjustments:
                sloped ground, poor access, hidden obstacles, additional posts.
              </div>

              <div className="mt-5 border-t pt-3 text-center text-xs text-muted-foreground">
                GreenLine Landscaping · greenline-demo.co.uk · Reply to book your site visit
              </div>
            </div>

            <Button onClick={handlePrint} className="mt-4 w-full">
              Download PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Owner inbox preview */}
      <Dialog open={ownerOpen} onOpenChange={setOwnerOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Owner inbox preview</DialogTitle>
          </DialogHeader>
          <div className="rounded-lg border bg-muted/40 p-4 font-mono text-xs">
            <div className="mb-2 flex items-center justify-between text-muted-foreground">
              <span>From: quotes@greenline-demo.co.uk</span>
              <span>{timestamp}</span>
            </div>
            <div className="font-semibold text-foreground">New enquiry - {jobLabel}</div>
            <div className="mt-3 space-y-1 text-foreground">
              <div>👤 {name}</div>
              <div>✉️ {email}</div>
              <div>📞 {phone}</div>
              <div>📍 {postcode}</div>
              <div className="pt-2">
                Job: {jobLabel} · {sizeLabel} · {access} access
              </div>
              {addons.length > 0 && (
                <div>Add-ons: {addons.map((a) => a.label).join(", ")}</div>
              )}
              <div className="pt-2 font-bold text-primary">
                Estimate: {fmtGBP(low)} – {fmtGBP(high)}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
