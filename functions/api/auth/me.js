import { json } from "../../_lib/http.js";
import { getUser, publicUser } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const user = await getUser(request, env);
    return user ? json({ user: publicUser(user) }) : json({ user: null }, 401);
  } catch {
    return json({ error: "تعذر التحقق من الجلسة." }, 503);
  }
}
