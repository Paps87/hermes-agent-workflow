// Audit-related TypeScript interfaces

export interface Issue {
  id: string;
  type: "meta" | "heading" | "link" | "image" | "performance" | "mobile" | "security";
  severity: "critical" | "warning" | "info";
  selector?: string;
  description: string;
  recommendation?: string;
  impact_score: number; // 1-10
}

export interface CategoryScores {
  technical: number;
  onpage: number;
  performance: number;
  mobile: number;
}

export interface Audit {
  id: string;
  url: string;
  status: "pending" | "processing" | "completed" | "failed";
  overall_score: number | null; // 0-100
  category_scores: CategoryScores | null;
  issues: Issue[];
  raw_metrics?: Record<string, unknown>;
  created_at: string;
  completed_at: string | null;
}

export interface AuditResponse {
  id: string;
  status: "pending" | "processing";
  estimated_completion_seconds: number;
}

export interface AuditResult extends Audit {}
