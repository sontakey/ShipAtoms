import { timingSafeEqual } from "node:crypto";

// Bearer token check against ADMIN_API_SECRET in constant time.
export function isAdmin(req: Request, env = process.env) {
  const secret = env.ADMIN_API_SECRET;
  if (!secret || secret.length < 16) return false;
  const header = req.headers.get("authorization") || "";
  const given = header.startsWith("Bearer ") ? header.slice(7) : "";
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
