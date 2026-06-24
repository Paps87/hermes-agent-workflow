"use client";

import { ScoreGauge } from "./ScoreGauge";
import { IssueList } from "./IssueList";
import type { AuditResult as StoredAudit } from "@/types/audit";

interface AuditReportProps {
  audit: StoredAudit;
}

export function AuditReport({ audit }: AuditReportProps) {
  const scoreColor =
    audit.overall_score && audit.overall_score >= 80
      ? "text-green-500"
      : audit.overall_score && audit.overall_score >= 60
      ? "text-yellow-500"
      : "text-red-500";

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">SEO Audit Report</h1>
        <p className="text-gray-600 dark:text-gray-400">{audit.url}</p>
        <p className="text-sm text-gray-500">
          Generated: {new Date(audit.created_at).toLocaleDateString()}
        </p>
      </div>

      {/* Overall Score */}
      <div className="flex justify-center mb-8">
        <ScoreGauge score={audit.overall_score ?? 0} colorClass={scoreColor} />
      </div>

      {/* Category Scores */}
      {audit.category_scores && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {(Object.entries(audit.category_scores) as [string, number][]).map(
            ([key, value]) => (
              <div key={key} className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className={`text-2xl font-bold ${value >= 80 ? "text-green-500" : value >= 60 ? "text-yellow-500" : "text-red-500"}`}>
                  {value}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {key === "onpage" ? "On-Page" : key}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Issues */}
      <IssueList issues={audit.issues} />

      {/* Export Button */}
      <div className="mt-8 text-center">
        <a
          href={`/api/export/pdf/${audit.id}`}
          className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          Export PDF Report
        </a>
      </div>
    </div>
  );
}
