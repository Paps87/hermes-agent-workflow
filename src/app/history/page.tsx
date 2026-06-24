"use client";

import Link from "next/link";
import { useState } from "react";

interface AuditRecord {
  id: string;
  url: string;
  score: number | null;
  date: string;
}

// Mock data for v1 (replace with API call in production)
const mockAudits: AuditRecord[] = [
  { id: "demo", url: "https://example.com", score: 72, date: "2026-06-24" },
  { id: "audit-2", url: "https://testsite.org", score: 85, date: "2026-06-23" },
  { id: "audit-3", url: "https://demo.net", score: 45, date: "2026-06-22" },
];

export default function HistoryPage() {
  const [audits] = useState<AuditRecord[]>(mockAudits);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit History</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Your past SEO audits</p>
          </div>
          <Link href="/" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            New Audit
          </Link>
        </div>

        {/* Audit list */}
        {audits.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No audits yet</p>
            <Link href="/" className="text-blue-600 hover:underline">
              Run your first audit →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {audits.map((audit) => (
              <Link
                key={audit.id}
                href={`/audit/${audit.id}`}
                className="block p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{audit.url}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{audit.date}</p>
                  </div>
                  <div className={`text-2xl font-bold ${
                    audit.score && audit.score >= 80 ? "text-green-500" :
                    audit.score && audit.score >= 60 ? "text-yellow-500" :
                    "text-red-500"
                  }`}>
                    {audit.score ?? "N/A"}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
