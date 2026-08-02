import packageJson from "../../../../package.json";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { status: "ok", version: packageJson.version || "unknown", timestamp: new Date().toISOString() },
    { status: 200, headers: { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" } },
  );
}
