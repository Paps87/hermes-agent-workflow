import { NextRequest, NextResponse } from "next/server";
import type { AuditResult as StoredAudit } from "@/types/audit";
import { validateUrl } from "@/lib/utils/url-validation";
import { runAudit } from "@/lib/audit/engine";
import { logInfo, logError } from "@/lib/utils/logger";
import { auditStore } from "@/lib/db/store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body as { url?: string };

    // Validate URL
    if (!url) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

    const validation = validateUrl(url);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Generate unique audit ID
    const auditId = crypto.randomUUID();
    
    logInfo("Starting audit job", { auditId, url });

    // Run audit (synchronous for v1 - could be async queue in production)
    const result = await runAudit(url);

    // Store result in memory (use database in production)
    const storedAudit: StoredAudit = {
      id: auditId,
      url,
      status: "completed",
      overall_score: result.overallScore,
      category_scores: result.categoryScores,
      issues: result.issues,
      raw_metrics: result.rawMetrics,
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
    };
    auditStore.set(auditId, storedAudit);

    logInfo("Audit completed and stored", { auditId, score: result.overallScore });

    return NextResponse.json(storedAudit);

  } catch (error) {
    logError("Audit API error", { 
      error: error instanceof Error ? error.message : String(error) 
    });
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
