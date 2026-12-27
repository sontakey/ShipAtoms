import { find, save, record } from "@/lib/newsletter/store";
import { readSigned } from "@/lib/newsletter/tokens";
import { stateless, preference } from "@/lib/newsletter/transport.mjs";
import { redirect, token } from "@/lib/newsletter/http";
async function remove(req: Request) {
  try {
    if (stateless) {
      const result = readSigned(req, "unsubscribe");
      if (!result.email) return "invalid";
      return await preference(result.email, false);
    }
    const key = token(req),
      row = key && (await find("unsubscribe_hash", key));
    if (!row) return "invalid";
    if (row.status === "confirmed" || row.status === "pending") {
      await preference(row.email, false);
      await save({ ...row, status: "unsubscribed", confirm_hash: null });
      await record("unsubscribed", row.source).catch(() => {});
    }
    return "ok";
  } catch {
    return "error";
  }
}
export async function GET(req: Request) {
  return redirect("unsubscribed", await remove(req));
}
export async function POST(req: Request) {
  const status = await remove(req);
  return Response.json(
    { ok: status === "ok" },
    { status: status === "ok" ? 200 : status === "error" ? 503 : 400 },
  );
}
