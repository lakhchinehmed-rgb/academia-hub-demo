import { cookie, json } from "./http.js";

const ITERATIONS = 210000;
const SESSION_SECONDS = 7 * 24 * 60 * 60;

function toBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function fromBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS }, key, 256);
  return `pbkdf2$${ITERATIONS}$${toBase64(salt)}$${toBase64(new Uint8Array(bits))}`;
}

export async function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  const [scheme, rounds, saltText, expectedText] = stored.split("$");
  const iterations = Number(rounds);
  if (scheme !== "pbkdf2" || !Number.isInteger(iterations) || iterations < 100000 || iterations > 600000 || !saltText || !expectedText) return false;
  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: fromBase64(saltText), iterations }, key, 256);
    const actual = new Uint8Array(bits), expected = fromBase64(expectedText);
    if (actual.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
    return diff === 0;
  } catch { return false; }
}

export async function createSession(env, userId) {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  const tokenHash = await digest(token);
  const expires = new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,?)")
    .bind(crypto.randomUUID(), userId, tokenHash, expires).run();
  return { token, maxAge: SESSION_SECONDS };
}

export async function getUser(request, env) {
  if (!env.DB) return null;
  const token = cookie(request, "ah_session");
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = await digest(token);
  const row = await env.DB.prepare(
    "SELECT u.id,u.email,u.display_name,u.role,u.account_status FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? LIMIT 1"
  ).bind(tokenHash, new Date().toISOString()).first();
  if (!row || row.account_status !== "active") return null;
  return { id: row.id, email: row.email, displayName: row.display_name, role: row.role };
}

export function requireRole(user, roles) {
  return Boolean(user && roles.includes(user.role));
}

export function publicUser(user) {
  return { id: user.id, email: user.email, displayName: user.displayName, role: user.role };
}

export async function authRequired(request, env) {
  const user = await getUser(request, env);
  return user ? { user } : { response: json({ error: "يلزم تسجيل الدخول للمتابعة." }, 401) };
}

export async function revokeSession(request, env) {
  const token = cookie(request, "ah_session");
  if (!token || !env.DB) return;
  await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
}

export async function checkRateLimit(request, env, scope, limit = 10, windowSeconds = 600) {
  const ip = request.headers.get("CF-Connecting-IP") || (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const bucket = await digest(scope + ":" + ip);
  const now = Math.floor(Date.now() / 1000);
  const start = now - (now % windowSeconds);
  await env.DB.prepare(
    "INSERT INTO api_rate_limits (bucket_key,window_start,attempts) VALUES (?,?,1) ON CONFLICT(bucket_key) DO UPDATE SET attempts=CASE WHEN window_start<? THEN 1 ELSE attempts+1 END,window_start=CASE WHEN window_start<? THEN excluded.window_start ELSE window_start END"
  ).bind(bucket,start,start,start).run();
  const row = await env.DB.prepare("SELECT attempts,window_start FROM api_rate_limits WHERE bucket_key=?").bind(bucket).first();
  return { allowed: Number(row?.attempts || 0) <= limit, retryAfter: Math.max(1, start + windowSeconds - now) };
}
