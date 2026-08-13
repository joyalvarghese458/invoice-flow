import "server-only";

type Details = Record<string, string | number | boolean | null | undefined>;

/** Logs only explicitly selected metadata. Never pass request bodies or database rows. */
export function logServerError(code: string, error: unknown, details: Details = {}) {
  const providerCode = typeof error === "object" && error && "code" in error && typeof error.code === "string" ? error.code : undefined;
  const safeError = { name: error instanceof Error ? error.name : "UnknownError", providerCode };
  console.error(JSON.stringify({ level: "error", code, ...details, error: safeError }));
}

/** Emits duration and explicitly selected, non-sensitive metadata only. */
export function logServerTiming(operation: string, startedAt: number, details: Details = {}) {
  console.info(JSON.stringify({
    level: "info",
    event: "server_timing",
    operation,
    durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
    ...details,
  }));
}

export async function measureServerOperation<T>(operation: string, work: () => PromiseLike<T>): Promise<T> {
  const startedAt = performance.now();
  try { return await work(); }
  finally { logServerTiming(operation, startedAt); }
}
