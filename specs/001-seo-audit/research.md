# Research: SEO Audit Engine Technical Decisions

## 1. Puppeteer vs Cheerio for Page Scraping

**Decision**: Use **Puppeteer** (headless Chrome) over Cheerio/pure HTTP scraping.

**Rationale**:
- SEO analysis requires rendering JavaScript-heavy pages (SPA frameworks like React/Vue/Angular)
- Core Web Vitals metrics (LCP, CLS, FID/INP) require actual browser rendering
- Mobile viewport simulation needs real Chrome emulation
- Cheerio only parses HTML — misses JS-rendered content, lazy-loaded images, dynamic meta tags

**Trade-offs**:
- Puppeteer is heavier (~100MB Chromium binary) but Vercel Serverless Functions support it with `@vercel/node` runtime or custom Docker containers
- Alternative: Use `puppeteer-core` + remote Chrome if memory becomes an issue on serverless
- Fallback for simple sites: Detect SPA frameworks and skip Puppeteer if page has no JS dependencies (rare)

**Implementation**: Run Puppeteer within API route handler with timeout (30s max). Cache results to avoid re-scanning same URL.

## 2. PageSpeed Insights API Integration

**Decision**: Use Google PageSpeed Insights REST API (free tier).

**Rationale**:
- Provides LCP, CLS, FID/INP metrics natively
- Free tier: 25 requests per 100 seconds per origin (sufficient for v1)
- No authentication required for basic usage
- Returns structured JSON with performance scores and diagnostics

**Rate Limit Handling**:
- Implement exponential backoff on 429 responses
- Queue audit jobs if rate limit approached
- Cache PageSpeed results for 24h (same URL → same metrics acceptable)

**Alternative Considered**: Lighthouse CI CLI — more comprehensive but requires full Chrome instance, too heavy for serverless.

## 3. PDF Generation Library

**Decision**: Use `@react-pdf/renderer` over `pdfkit`.

**Rationale**:
- React-based API integrates naturally with Next.js component model
- Supports dynamic content (conditional rendering of issues by severity)
- Better typography control and responsive layouts
- Active maintenance, TypeScript support

**Alternative Considered**: `pdfkit` — lower-level, more flexible but requires manual layout calculations. Overkill for report generation.

## 4. Database Schema Design

**Decision**: Supabase PostgreSQL with Row Level Security (RLS).

**Rationale**:
- Built-in auth (email/password or OAuth) ready to add later
- Real-time subscriptions for audit progress updates
- Automatic backups and scaling
- Free tier: 500MB database, 2 concurrent connections

**Tables**:
- `users` — id, email, created_at, subscription_tier
- `audits` — id, user_id, url, status, overall_score, category_scores (JSONB), created_at
- `issues` — id, audit_id, type, severity, selector, description, recommendation

## 5. Authentication Strategy for v1

**Decision**: No authentication required for MVP. Email capture on first audit only.

**Rationale**:
- Reduces friction for first-time users
- Audit history tied to browser localStorage + email backup
- Auth can be added later without data migration (add user_id nullable initially)

**Future**: Supabase auth with email magic links or OAuth providers (Google, GitHub).
