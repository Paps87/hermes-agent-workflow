import { NextRequest, NextResponse } from "next/server";
import type { AuditResult as StoredAudit } from "@/types/audit";
import { auditStore } from "@/lib/db/store";
import { generatePDFBlob } from "@/lib/pdf/generator";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Fetch audit from store
    const audit = auditStore.get(id);
    
    if (!audit) {
      return NextResponse.json(
        { error: "Audit not found" },
        { status: 404 }
      );
    }

    // Generate PDF blob
    const blob = await generatePDFBlob(audit);
    
    // Return as downloadable file
    return new NextResponse(blob, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="seo-audit-${id}.pdf"`,
      },
    });

  } catch (error) {
    console.error("PDF export error:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
