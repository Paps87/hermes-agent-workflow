"use client";

interface ProgressIndicatorProps {
  status: "pending" | "processing" | "completed" | "failed";
  progress?: number; // 0-100
}

export function ProgressIndicator({ status, progress = 0 }: ProgressIndicatorProps) {
  const messages = {
    pending: "Preparing audit...",
    processing: `Analyzing website... ${progress}%`,
    completed: "Audit complete!",
    failed: "Audit failed. Please try again.",
  };

  return (
    <div className="flex flex-col items-center justify-center py-12">
      {/* Spinner */}
      {status !== "completed" && status !== "failed" && (
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
      )}

      {/* Progress bar */}
      {status === "processing" && (
        <div className="w-64 bg-gray-200 rounded-full h-2 mb-4">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Message */}
      <p className={`text-lg font-medium ${status === "failed" ? "text-red-500" : status === "completed" ? "text-green-500" : ""}`}>
        {messages[status]}
      </p>
    </div>
  );
}
