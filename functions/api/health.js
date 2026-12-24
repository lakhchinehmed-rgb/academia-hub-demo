/**
 * GET /api/health
 * Read-only deployment check. Never returns secrets, database contents or exception text.
 */
export async function onRequestGet({ env }) {
  const checks = {
    database: "not_configured",
    object_storage: env.FILES ? "binding_present" : "not_configured"
  };

  if (env.DB) {
    try {
      await env.DB.prepare("SELECT 1 AS ok").first();
      checks.database = "connected";
    } catch {
      checks.database = "unavailable";
    }
  }

  const ready = checks.database === "connected" && checks.object_storage === "binding_present";

  return new Response(JSON.stringify({
    service: "academia-hub-api",
    status: ready ? "ready" : "setup_required",
    checks,
    timestamp: new Date().toISOString()
  }), {
    status: ready ? 200 : 503,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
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
