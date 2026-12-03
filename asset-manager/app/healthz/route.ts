import { db } from "@/lib/db";

// Liveness/readiness probe for Docker/Kubernetes: also proves SQLite is writable-open.
export function GET() {
  try {
    db().prepare("SELECT 1").get();
    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "error" }, { status: 503 });
  }
}
