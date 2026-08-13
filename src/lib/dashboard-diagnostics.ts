import "server-only";
import { headers } from "next/headers";
import { getProcessDiagnostics } from "@/lib/server-logger";

export type DashboardDiagnostics = {
  traceId: string;
  pathname: string;
  method: string;
  requestCategory: string;
  processInstanceId: string;
  processAgeMs: number;
};

export async function getDashboardDiagnostics(): Promise<DashboardDiagnostics | null> {
  const requestHeaders = await headers();
  const traceId = requestHeaders.get("x-internal-request-trace");
  const pathname = requestHeaders.get("x-internal-request-path");
  if (!traceId || pathname !== "/dashboard") return null;
  return {
    traceId,
    pathname,
    method: requestHeaders.get("x-internal-request-method") ?? "UNKNOWN",
    requestCategory: requestHeaders.get("x-internal-request-category") ?? "unknown",
    ...getProcessDiagnostics(),
  };
}
