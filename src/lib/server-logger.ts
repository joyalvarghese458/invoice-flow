import "server-only";

type Details = Record<string, string | number | boolean | null | undefined>;

/** Logs only explicitly selected metadata. Never pass request bodies or database rows. */
export function logServerError(code: string, error: unknown, details: Details = {}) {
  const providerCode = typeof error === "object" && error && "code" in error && typeof error.code === "string" ? error.code : undefined;
  const safeError = { name: error instanceof Error ? error.name : "UnknownError", providerCode };
  console.error(JSON.stringify({ level: "error", code, ...details, error: safeError }));
}
