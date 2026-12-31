import { createHmac, timingSafeEqual } from "node:crypto";

function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const usernameExpected = process.env.ADMIN_USERNAME;
  const passwordExpected = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_TOKEN_SECRET;
  if (!usernameExpected || !passwordExpected || !secret) return json({ error: "Admin environment variables are not configured in Netlify." }, 500);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request" }, 400); }
  if (body.username !== usernameExpected || body.password !== passwordExpected) return json({ error: "Wrong Admin Username or Password!" }, 401);
  const payload = Buffer.from(JSON.stringify({ sub: usernameExpected, exp: Date.now() + 8 * 60 * 60 * 1000 })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return json({ token: `${payload}.${signature}` });
};
