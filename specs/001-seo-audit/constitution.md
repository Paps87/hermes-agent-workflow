# SEO Audit SaaS Constitution

## Core Principles

### I. MVP-First Development
Every feature must deliver user value independently. Build the smallest viable version that solves the core problem before adding polish. Single-page audit (US1) is the absolute minimum — everything else depends on it.

### II. Test-Driven Where It Matters
Critical paths require tests: URL validation, audit engine core logic, PDF generation. UI components can be tested via E2E but don't block development. Red-Green-Refactor for backend services only.

### III. Simplicity Over Architecture
No microservices, no message queues, no complex caching layers in v1. Single Next.js app with serverless functions. PostgreSQL via Supabase. One audit worker process. Scale up before refactoring.

### IV. User Feedback Loops
Every user action must have visible feedback: progress indicators during audits, clear error messages, downloadable reports. If a user waits >5 seconds without feedback, it's a UX failure.

### V. Observability by Default
All audit jobs log structured JSON to stdout. Error tracking via Sentry (free tier). Performance metrics tracked per endpoint. No feature ships without its logging instrumentation.

## Technology Constraints

- **Frontend**: Next.js 14+ with TypeScript, TailwindCSS, shadcn/ui components
- **Backend**: Next.js API routes + serverless functions for audit processing
- **Database**: Supabase PostgreSQL (free tier → Pro at scale)
- **Storage**: Vercel blob or Supabase storage for PDF exports
- **External APIs**: Google PageSpeed Insights (free), optional Screaming Frog integration
- **Hosting**: Vercel (frontend + API) with edge functions where possible

## Development Workflow

1. **Specify** → Write spec.md with user stories and acceptance criteria
2. **Plan** → Create plan.md, research.md, data-model.md, contracts/
3. **Tasks** → Generate tasks.md with dependency-ordered implementation steps
4. **Implement** → Execute tasks in order, commit after each completed task
5. **Review** → Verify all acceptance criteria met before marking feature complete

## Governance

This constitution supersedes all other development practices for this project. Any deviation requires documented justification in plan.md Complexity Tracking section. Version: 1.0.0 | Ratified: 2026-06-24
