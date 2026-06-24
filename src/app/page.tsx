"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

export default function Home() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      setError("Please enter a valid URL (e.g., https://example.com)");
      return;
    }

    // Trigger audit
    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        throw new Error("Failed to start audit");
      }

      const data = await response.json();
      // Redirect to audit results page
      window.location.href = `/audit/${data.id}`;
    } catch (err) {
      setError("Failed to start audit. Please try again.");
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">
          SEO Audit SaaS
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
          Enter any URL to get a comprehensive SEO analysis report with scores, issues, and actionable recommendations.
        </p>

        <form onSubmit={handleSubmit} className="flex gap-2 max-w-lg mx-auto mb-4">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Audit
          </button>
        </form>

        {error && (
          <p className="text-red-500 text-sm mb-4">{error}</p>
        )}

        <div className="mt-12 grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">50+</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">SEO Metrics</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">&lt;60s</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Audit Time</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">PDF</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Export Reports</div>
          </div>
        </div>

        <nav className="mt-8">
          <Link href="/history" className="text-blue-600 hover:underline">
            View Audit History →
          </Link>
        </nav>
      </div>
    </div>
  );
}
