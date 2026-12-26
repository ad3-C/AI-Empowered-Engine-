# 🌊 AURELIA V2.0 - Ultimate AI Content Platform

## 🎯 Overview
Enterprise-grade AI content generation, publishing, and monetization platform with automated royalty distribution.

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

### Build Command
```bash
npm install && npx prisma generate && npm run build
```

### Start Command
```bash
npm start
```

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `NODE_ENV` - production
- `NEXT_PUBLIC_BASE_URL` - Your live URL

## 📊 Business Model
- **70%** → Creator (Seller)
- **20%** → Platform Fee
- **10%** → Operations

## 🛠️ Tech Stack
- Next.js 14 (App Router)
- Prisma 5.22.0 + PostgreSQL
- Tailwind CSS + Framer Motion
- Zod Validation
- TypeScript

## 📝 License
MIT © AURELIA Team
