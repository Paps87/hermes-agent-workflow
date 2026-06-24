import { NextRequest, NextResponse } from "next/server";
import type { AuditResult as StoredAudit } from "@/types/audit";
import { auditStore } from "@/lib/db/store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // For v1 demo: if no ID provided, run a new audit on example.com
    if (id === "demo") {
      return NextResponse.json({
        id: "demo",
        url: "https://example.com",
        status: "completed" as const,
        overall_score: 72,
        category_scores: { technical: 85, onpage: 68, performance: 65, mobile: 90 },
        issues: [
          { id: "1", type: "meta", severity: "warning", description: "Meta description too short (42 chars)", recommendation: "Expand to 150-160 characters", impact_score: 7 },
          { id: "2", type: "image", severity: "critical", description: "3 of 5 images missing alt text", recommendation: "Add descriptive alt attributes", impact_score: 8 },
          { id: "3", type: "performance", severity: "warning", description: "LCP is 3.2s (target: <2.5s)", recommendation: "Optimize largest contentful element", impact_score: 6 },
        ],
        created_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
      });
    }

    // Try to find in store
    const audit = auditStore.get(id);
    
    if (!audit) {
      return NextResponse.json(
        { error: "Audit not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(audit);

  } catch (error) {
    console.error("Audit GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Export for testing and POST route integration
export { auditStore };
