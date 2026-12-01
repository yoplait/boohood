import { db } from "@/server/db";

export const dynamic = "force-dynamic";

/** Liveness and database readiness. Exposes no data. */
export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", db: "ok" });
  } catch {
    return Response.json({ status: "degraded", db: "unreachable" }, { status: 503 });
  }
}
