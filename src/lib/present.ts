import type { ContractResult } from "@/lib/contract";

// Output layer: decides how a result is shown. No rules here.

export interface ResultView {
  heading: "Available" | "Unavailable";
  tone: "success" | "error";
  message: string;
  codeLine: string;
}

export function toResultView(result: ContractResult): ResultView {
  return {
    heading: result.available ? "Available" : "Unavailable",
    tone: result.available ? "success" : "error",
    message: result.message,
    codeLine: `Reason code: ${result.reasonCode}`,
  };
}
