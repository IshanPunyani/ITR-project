# TaxPro - Indian Income Tax Return Filing Platform

A production-grade hybrid AI/Rule-based Income Tax Return filing platform for Chartered Accountants, tax professionals, firms, and taxpayers.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                       │
│  ┌─────────┬──────────┬───────────┬──────────────────┐ │
│  │  Auth   │Dashboard │ Documents │  Tax Computation  │ │
│  ├─────────┼──────────┼───────────┼──────────────────┤ │
│  │Validation│Reconcile│AI Assist  │ Review & Approve  │ │
│  └─────────┴──────────┴───────────┴──────────────────┘ │
└─────────────────────────┬───────────────────────────────┘
                          │ REST API
┌─────────────────────────┴───────────────────────────────┐
│                   BACKEND (Express.js)                    │
│  ┌─────────────────────────────────────────────────────┐│
│  │              ENGINES (Rule-Based)                    ││
│  │  Tax Computation │ Validation │ Reconciliation      ││
│  └─────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────┐│
│  │           AI LAYER (Optional)                       ││
│  │  OpenAI Integration │ Prompts │ Extraction          ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────┴───────────────────────────────┐
│                  SUPABASE                                 │
│   PostgreSQL │ Auth │ Storage │ Realtime                 │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| AI | OpenAI API (optional) |
| State | Zustand |

## Modes

### Standard Mode (Non-AI)
- Fully rule-based tax computation
- Manual document management
- Traditional CA workflow
- No external API dependency

### AI-Assisted Mode
- OCR document extraction
- Intelligent recommendations
- Mismatch explanations
- Regime comparison insights
- Risk analysis

## Quick Start

### Prerequisites
- Node.js 18+
- Supabase account
- OpenAI API key (optional, for AI mode)

### Setup

```bash
# Clone
git clone <repo-url>
cd ITR-project

# Frontend
cd client
npm install
cp .env.example .env  # Configure Supabase keys
npm run dev

# Backend (in new terminal)
cd server
npm install
cp .env.example .env  # Configure keys
npm run dev
```

### Database Setup
1. Create a Supabase project
2. Run `server/src/database/schema.sql` in the SQL editor
3. Enable Row Level Security
4. Create storage bucket named `documents`

## Module Overview

| Module | Description |
|--------|-------------|
| Auth | Login, Signup, RBAC (Admin, CA, Associate, Client) |
| Dashboard | Filing overview, stats, activity logs |
| Documents | Upload, classify, version control |
| Computation | Rule-based tax engine (Old/New regime) |
| Validation | PAN/Aadhaar/TDS/AIS checks |
| Reconciliation | AIS vs 26AS vs declared income |
| AI Assistant | Chat-based tax guidance (optional) |
| Review | Approval workflow (Associate→Senior→Partner) |
| JSON Generation | ITR utility-compatible output |

## Supported ITR Forms
- ITR-1 (Sahaj) - Salaried individuals
- ITR-2 - Capital gains, multiple house property
- ITR-3 - Business/profession income
- ITR-4 (Sugam) - Presumptive income
- ITR-5 - Firms, LLPs
- ITR-6 - Companies
- ITR-7 - Trusts

## Security
- Supabase Auth with JWT
- Row Level Security (RLS)
- Encrypted storage
- Audit logging
- Role-based access control

## License
Proprietary - All Rights Reserved
