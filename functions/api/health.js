/**
 * GET /api/health
 * Read-only deployment check. Never returns secrets, database contents or exception text.
 * Object storage is optional until private uploads are enabled.
 */
export async function onRequestGet({ env }) {
  const checks = {
    database: "not_configured",
    object_storage: env.FILES ? "configured" : "optional_not_configured"
  };

  if (env.DB) {
    try {
      await env.DB.prepare("SELECT 1 AS ok").first();
      checks.database = "connected";
    } catch {
      checks.database = "unavailable";
    }
  }

  const ready = checks.database === "connected";

  return new Response(JSON.stringify({
    service: "academia-hub-api",
    status: ready ? "ready" : "setup_required",
    checks,
    timestamp: new Date().toISOString()
  }), {
    status: ready ? 200 : 503,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

export async function onRequest(context) {
  if (context.request.method !== "GET") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { "allow": "GET", "cache-control": "no-store" }
    });
  }
  return onRequestGet(context);
}
