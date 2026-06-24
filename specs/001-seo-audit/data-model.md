# Data Model: SEO Audit SaaS

## Entities

### User

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, default gen_random_uuid() | Unique user identifier |
| email | varchar(255) | UNIQUE, NOT NULL | User email (nullable in v1 for guest audits) |
| created_at | timestamptz | default now() | Account creation timestamp |
| subscription_tier | varchar(20) | default 'free' | free / pro / agency |

**Notes**: v1 allows guest audits without account. Email captured on first audit completion for history tracking. Auth module added later via Supabase auth.

### Audit

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, default gen_random_uuid() | Unique audit identifier |
| user_id | UUID | FK → users.id, nullable | Associated user (nullable for guests) |
| url | varchar(2048) | NOT NULL | Audited URL |
| status | varchar(20) | default 'pending' | pending / processing / completed / failed |
| overall_score | integer | CHECK (overall_score BETWEEN 0 AND 100), nullable | Composite SEO score |
| category_scores | jsonb | nullable | {"technical": 85, "onpage": 72, "performance": 68, "mobile": 90} |
| raw_metrics | jsonb | nullable | PageSpeed Insights response + custom metrics |
| created_at | timestamptz | default now() | Audit creation timestamp |
| completed_at | timestamptz | nullable | When audit finished processing |

**Indexes**: 
- `idx_audits_user_id` on user_id (for history queries)
- `idx_audits_created_at` on created_at (for sorting)

### Issue

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, default gen_random_uuid() | Unique issue identifier |
| audit_id | UUID | FK → audits.id ON DELETE CASCADE | Parent audit |
| type | varchar(50) | NOT NULL | meta / heading / link / image / performance / mobile / security |
| severity | varchar(20) | CHECK (severity IN ('critical', 'warning', 'info')) | Issue priority level |
| selector | varchar(1024), nullable | CSS selector or element path | Affected page element |
| description | text | NOT NULL | Human-readable issue description |
| recommendation | text, nullable | Suggested fix | Actionable remediation guidance |
| impact_score | integer | CHECK (impact_score BETWEEN 0 AND 10) | Estimated SEO impact (1-10) |

**Indexes**: 
- `idx_issues_audit_id` on audit_id (for report generation)
- `idx_issues_severity` on severity (for filtering)

## Relationships

```
users (1) ──────< audits (N) ──────< issues (N)
```

- One user can have many audits (or zero for guests who never complete an audit)
- One audit has many issues (typically 15-50 per single-page audit)
- Issues are deleted when parent audit is deleted (CASCADE)

## API Contract Summary

### POST /api/audit

**Request Body**:
```json
{ "url": "https://example.com" }
```

**Response** (202 Accepted):
```json
{ 
  "id": "uuid-here",
  "status": "processing",
  "estimated_completion_seconds": 30 
}
```

### GET /api/audit/:id

**Response** (200 OK):
```json
{
  "id": "uuid",
  "url": "https://example.com",
  "status": "completed",
  "overall_score": 78,
  "category_scores": { "technical": 85, "onpage": 72, "performance": 68, "mobile": 90 },
  "issues": [ ... ],
  "created_at": "2026-06-24T10:30:00Z",
  "completed_at": "2026-06-24T10:30:35Z"
}
```

### GET /api/export/pdf/:id

**Response**: PDF binary stream (Content-Type: application/pdf)

## Supabase Setup SQL

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  subscription_tier VARCHAR(20) DEFAULT 'free'
);

-- Audits table
CREATE TABLE audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  url VARCHAR(2048) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  overall_score INTEGER CHECK (overall_score BETWEEN 0 AND 100),
  category_scores JSONB,
  raw_metrics JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Issues table
CREATE TABLE issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID REFERENCES audits(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) CHECK (severity IN ('critical', 'warning', 'info')),
  selector VARCHAR(1024),
  description TEXT NOT NULL,
  recommendation TEXT,
  impact_score INTEGER CHECK (impact_score BETWEEN 0 AND 10)
);

-- Indexes
CREATE INDEX idx_audits_user_id ON audits(user_id);
CREATE INDEX idx_audits_created_at ON audits(created_at DESC);
CREATE INDEX idx_issues_audit_id ON issues(audit_id);
CREATE INDEX idx_issues_severity ON issues(severity);

-- Row Level Security (enable when auth is added)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
```
