const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "same-origin"
};

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...headers }
  });
}

export function fail(message, status = 400) {
  return json({ error: message }, status);
}

export async function readJson(request, maxBytes = 16000) {
  const type = request.headers.get("content-type") || "";
  if (!type.toLowerCase().includes("application/json")) throw new Error("يجب إرسال البيانات بصيغة JSON.");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new Error("حجم البيانات أكبر من المسموح.");
  try { return JSON.parse(raw); } catch { throw new Error("صيغة البيانات غير صحيحة."); }
}

export function safeText(value, max = 3000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function validEmail(value) {
  return typeof value === "string" && value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}

export function cookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return "";
}

export function setSessionCookie(token, maxAge = 604800) {
  return `ah_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearSessionCookie() {
  return "ah_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}

export function uuid() {
  return crypto.randomUUID();
}
