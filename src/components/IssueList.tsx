"use client";

import { useState } from "react";
import type { Issue } from "@/types/audit";

interface IssueListProps {
  issues: Issue[];
}

type SeverityFilter = "all" | "critical" | "warning" | "info";

export function IssueList({ issues }: IssueListProps) {
  const [filter, setFilter] = useState<SeverityFilter>("all");

  const filteredIssues =
    filter === "all" ? issues : issues.filter((i) => i.severity === filter);

  const severityColors = {
    critical: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    warning: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    info: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  };

  const severityBorder = {
    critical: "border-l-red-500",
    warning: "border-l-yellow-500",
    info: "border-l-blue-500",
  };

  return (
    <div>
      {/* Filter buttons */}
      <div className="flex gap-2 mb-4">
        {(["all", "critical", "warning", "info"] as SeverityFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
            }`}
          >
            {f === "all" ? `All (${issues.length})` : `${f} (${issues.filter((i) => i.severity === f).length})`}
          </button>
        ))}
      </div>

      {/* Issues list */}
      <div className="space-y-3">
        {filteredIssues.map((issue) => (
          <div
            key={issue.id}
            className={`p-4 border-l-4 ${severityBorder[issue.severity]} bg-white dark:bg-gray-800 rounded-r-lg shadow-sm`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${severityColors[issue.severity]}`}>
                {issue.severity}
              </span>
              <span className="text-xs text-gray-500 capitalize">{issue.type}</span>
            </div>
            <p className="font-medium mb-1">{issue.description}</p>
            {issue.recommendation && (
              <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                → {issue.recommendation}
              </p>
            )}
          </div>
        ))}
      </div>

      {filteredIssues.length === 0 && (
        <p className="text-center text-gray-500 py-8">No issues found for this filter.</p>
      )}
    </div>
  );
}
