# 🌊 AURELIA V2.0 - Ultimate AI Content Platform

## 🎯 Overview
AURELIA is an early AI-content marketplace prototype. Evidence review is a
browser-only metadata check; AI generation, evidence retrieval, DOI registration,
payments, and royalty distribution are not production-ready integrations.

Start with the [product principles](docs/PRODUCT_PRINCIPLES.md), [implementation
roadmap](docs/IMPLEMENTATION_ROADMAP.md), and [evidence review guide](docs/EVIDENCE_REVIEW.md).

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
# Create .env file from example
cp .env.example .env
# Add your DATABASE_URL

# Push schema to database
npx prisma db push

# Generate Prisma Client
npx prisma generate
```

### 3. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000`

## 🗄️ Database Commands
```bash
npx prisma studio      # Visual DB editor
npx prisma db push     # Sync schema
npx prisma generate    # Regenerate client
```

## 🌐 Deploy to Render

1. Push this repository to GitHub and create a new **Blueprint** in Render using
   the repository's `render.yaml`.
2. Render provisions the Node web service and PostgreSQL database. The build
   command installs dependencies and builds Next.js; the start command applies
   committed Prisma migrations before starting the server.
3. After the first deploy, set `NEXT_PUBLIC_BASE_URL` in the web service's
   environment to its public `https://...onrender.com` URL, then redeploy.
4. Add any payment or AI provider credentials you use as secret environment
   variables in Render. Do not commit `.env` or production credentials.

The Blueprint uses Render's free plans to make setup accessible. Free
PostgreSQL databases expire after 30 days, so choose a paid database plan for
persistent production data. Free web services may spin down when idle.

## 📊 Business Model

The 70% creator / 20% platform / 10% operations split is a proposed model, not a
verified live payout flow. Do not accept production payments until the ledger
implements and reconciles every share.

## 🛠️ Tech Stack
- Next.js 16 (App Router)
- Prisma 5.22.0 + PostgreSQL
- Tailwind CSS + Framer Motion
- Zod Validation
- TypeScript

## ⚠️ Production readiness

The `/api/ai-generate` endpoint is disabled with HTTP 503. It does not create
products, random quality scores, or DOI-shaped identifiers. AI generation,
evidence retrieval, DOI registration, and human approval remain future
milestones. Do not enable public or commercial use until the roadmap's release
gates are implemented and verified.

## 📝 License
MIT © AURELIA Team
