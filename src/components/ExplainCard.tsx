import { useState } from "react";
import { Sparkles, Loader2, AlertTriangle } from "lucide-react";
import type { MockMode } from "@/lib/explain";
import { explainAvailability, buildFallbackExplanation } from "@/lib/explain";
import type { ExplainRequest } from "@/lib/explain";

interface ExplainCardProps {
  request: ExplainRequest;
}

export function ExplainCard({ request }: ExplainCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<MockMode>("normal");
  const [isLoading, setIsLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);

  async function handleExplain() {
    setIsOpen(true);
    setIsLoading(true);
    const result = await explainAvailability(request, mode);
    if (result.ok) {
      setExplanation(result.explanation);
      setUsedFallback(false);
    } else {
      setExplanation(buildFallbackExplanation(request));
      setUsedFallback(true);
    }
    setIsLoading(false);
  }

  function handleModeChange(nextMode: MockMode) {
    setMode(nextMode);
    setExplanation(null);
    setUsedFallback(false);
    setIsOpen(false);
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <button
          onClick={handleExplain}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isLoading ? "Generating…" : "Explain availability"}
        </button>
        <label className="flex items-center gap-2 text-xs text-amber-800">
          <span className="font-medium">Mock mode</span>
          <select
            value={mode}
            onChange={(e) => handleModeChange(e.target.value as MockMode)}
            disabled={isLoading}
            className="rounded-md border border-amber-300 bg-white px-2 py-1.5 text-xs text-amber-900 focus:border-amber-400 focus:ring-2 focus:ring-amber-200 outline-none"
          >
            <option value="normal">Normal</option>
            <option value="slow">Slow (timeout)</option>
            <option value="error">Error</option>
            <option value="missing_key">Missing key</option>
          </select>
        </label>
      </div>

      {isOpen && explanation && (
        <div className="rounded-xl border border-amber-300 bg-white p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-amber-800">
                Generated explanation (mock) — not the confirmed result
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                The status above is the confirmed result from the deterministic checker.
              </p>
              <p className="text-sm text-slate-700 mt-2 leading-relaxed">{explanation}</p>
              {usedFallback && (
                <p className="text-xs text-amber-600 mt-2 italic">
                  The explanation service was unavailable; this is a safe fallback built from the confirmed reason.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
