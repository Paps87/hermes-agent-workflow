"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { AuditReport } from "@/components/AuditReport";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import type { AuditResult as StoredAudit } from "@/types/audit";

export default function AuditPage() {
  const router = useRouter();
  const params = useParams();
  const auditId = params?.id as string;

  const [audit, setAudit] = useState<StoredAudit | null>(null);
  const [status, setStatus] = useState<"pending" | "processing" | "completed" | "failed">("processing");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // For demo mode, show mock data immediately
    if (auditId === "demo") {
      setTimeout(() => {
        setAudit({
          id: "demo",
          url: "https://example.com",
          status: "completed",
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
        setStatus("completed");
      }, 1500);
      return;
    }

    // Simulate progress for real audits
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);

    // Fetch audit result
    const fetchAudit = async () => {
      try {
        const response = await fetch(`/api/audit/${auditId}`);
        if (!response.ok) throw new Error("Audit not found");
        const data = await response.json();
        setAudit(data);
        setStatus("completed");
        setProgress(100);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load audit");
        setStatus("failed");
      } finally {
        clearInterval(interval);
      }
    };

    fetchAudit();

    return () => clearInterval(interval);
  }, [auditId]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-500 mb-2">Error</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button onClick={() => router.push("/")} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (status !== "completed" || !audit) {
    return <ProgressIndicator status={status} progress={progress} />;
  }

  return <AuditReport audit={audit} />;
}
