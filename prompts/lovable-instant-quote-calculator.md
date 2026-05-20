# Lovable prompt — Instant Quote Calculator (Landscaping demo)

Copy everything inside the block below into Lovable as your initial build prompt.

---

```
Build a mobile-first customer-facing "Instant Quote Calculator" demo for a UK landscaping & fencing business called **GreenLine Landscaping**. This is a portfolio demo to show small business owners — it must feel polished, fast, and credible in under 60 seconds of use.

## Purpose

A homeowner fills in a short form about the job they want. The price updates live as they answer. They submit and receive a ballpark estimate PDF by email (simulated in demo). The business owner also gets a copy with the enquiry details.

The core pitch this demo supports: "Stop losing jobs because your quote took two days — send a ballpark in two minutes, confirm on the visit."

## Brand & feel

- Business: GreenLine Landscaping — fencing, patios, lawn care, driveways
- Location vibe: UK (GBP £, British spelling)
- Style: Clean, trustworthy tradesman — not corporate SaaS. Greens and earthy neutrals. Simple sans-serif. Looks good on a phone screen (owner will demo this in a pub / on site).
- Tone: Professional but approachable. No jargon.

## User flow

### Customer flow (primary)

1. Land on a single-page quote form with business name, logo placeholder, and tagline: "Get a ballpark estimate in 2 minutes — final price confirmed after site visit."
2. Step through 4–5 short questions (can be one scrolling page OR simple step wizard — prefer single scrollable page for speed).
3. See **live price estimate** update in a sticky summary card as they change inputs.
4. Enter name, email, phone, postcode at the end.
5. Submit → success screen showing the estimate range + "Check your email for your PDF quote."
6. Simulate email: show a toast or modal preview of what the PDF/email would contain (no real email integration required for v1 — mock it clearly with a "Demo: email sent" preview panel the owner can open).

### Owner notification (demo)

On submit, also show a collapsible "Business owner inbox preview" panel (for demo purposes only) showing what Mike would receive: customer details, job summary, estimated range, timestamp.

## Form fields & pricing logic

Use simple, transparent rules so the demo is easy to explain. Display a breakdown table in the summary card (labour / materials / access adjustment).

### Job type (required, radio or cards)

- **Fence installation** — base £320 per panel
- **Patio / paving** — base £85 per m²
- **Lawn turfing** — base £18 per m²
- **Driveway (gravel)** — base £45 per m²
- **Garden clearance** — base £350 half-day, £650 full-day

### Job size (required, depends on type)

- Fence: number of panels (slider 1–20, default 6)
- Patio / lawn / driveway: area in m² (slider 10–100, default 30)
- Clearance: half-day or full-day toggle

### Access difficulty (required, radio)

- **Easy** (wide gate, flat ground) — ×1.0
- **Moderate** (narrow gate, some steps) — ×1.15
- **Difficult** (slope, tight access, hand-carry only) — ×1.35

Show a one-line helper under each option (e.g. Difficult: "Sloped or tight access — labour increases").

### Optional add-ons (checkboxes)

- Remove old fence/debris: +£180
- Dispose of waste (skip): +£220
- Premium posts (concrete slotted): +£12 per panel (fence only)
- Edging / finishing: +£140

### Postcode (required, text)

Just capture it — no real lookup. If postcode entered, show note: "Site visit to confirm — prices vary by location."

## Price display rules

- Calculate subtotal from base × size × access multiplier + add-ons.
- Display as a **range**: estimate −5% to estimate +10% (round to nearest £50).
- Example display: **£4,200 – £4,800**
- Subtext always visible: "Ballpark estimate only. Final price confirmed after free site visit."
- Show itemised breakdown: base, access adjustment, add-ons, total before range.

## Estimate PDF preview (mock)

On submit, generate an in-app preview (styled like a PDF) containing:

- GreenLine Landscaping header + placeholder logo
- Customer name, email, phone, postcode
- Job summary (type, size, access, add-ons)
- **Estimated range: £X – £Y**
- Prominent disclaimer box: "This is a ballpark estimate based on the information provided. Final price will be confirmed after a site visit. Typical adjustments: sloped ground, poor access, hidden obstacles, additional posts."
- Footer: "GreenLine Landscaping | greenline-demo.co.uk | Reply to book your site visit"
- Button: "Download PDF" (can generate client-side PDF or print-friendly view)

## UI components

1. **Hero strip** — business name, one-line value prop, trust line ("Subject to site visit — no obligation")
2. **Live estimate card** (sticky on mobile) — big range number, colour accent, breakdown accordion
3. **Form sections** with clear labels and icons per job type
4. **Submit CTA** — "Email my ballpark quote"
5. **Success state** — tick, estimate recap, "What happens next" (3 steps: we review → site visit → confirmed quote)
6. **Demo mode banner** (subtle, top) — "Portfolio demo — GreenLine Landscaping" so viewers know it's a sample

## Sample pre-fill for demo

Add a small "Try sample enquiry" button that auto-fills: 6-panel fence, easy access, no add-ons → should show roughly **£1,900 – £2,200** range. Lets the owner demo instantly without typing.

## Technical preferences

- React + Tailwind
- Mobile-first responsive
- Fast, no page reloads — instant recalculation on input change
- Accessible form labels and focus states
- Use realistic GBP formatting (£1,850 not 1850)
- No backend required for v1 — client-side pricing + mock email/PDF preview
- Optional: if easy, add Supabase later hook comment — skip for now

## Do NOT include

- User accounts / login
- Payment processing
- Real email sending (mock only)
- Complex admin dashboard (owner preview panel is enough)
- Generic "contact us" form with no price output

## Success criteria

A landscaper watching this demo should think: "I could text that link when I'm on site and they'd have a number tonight — I'd confirm when I visit." The live price updating as you drag the panel slider is the wow moment. Keep it simple, fast, and demo-ready in one sitting.
```

---

## After Lovable builds v1

Optional follow-up prompts:

1. **Polish:** "Make the sticky estimate card more prominent on mobile. Add subtle animation when the price updates."
2. **PDF:** "Add a client-side PDF download using the estimate preview layout."
3. **Owner view:** "Add a `/owner` route showing a list of mock submitted enquiries for demo purposes."
