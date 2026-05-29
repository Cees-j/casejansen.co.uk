# Case Solved | marketing site

One-page React site for Case Solved. See [design.md](./design.md) for content and structure.

## Setup

1. Edit `src/site.config.ts` with your name, town, email, and LinkedIn URL.
2. Add a screenshot at `public/demo-job-costing.png` (or update the path in config).
3. Optionally set `jobCostingDemoUrl` for a live demo link.
4. Copy `.env.example` to `.env` and add a [Formspree](https://formspree.io) endpoint if you want the form to submit without opening the visitor's email app.

```bash
npm install
npm run dev
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import the project in [Vercel](https://vercel.com) and set the root directory to `web_app`.
3. Add `VITE_FORMSPREE_ENDPOINT` under Environment Variables if using Formspree.

Vercel auto-detects Vite; `vercel.json` is included as a fallback.
