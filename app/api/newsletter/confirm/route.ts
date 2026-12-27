import { find, save, record } from "@/lib/newsletter/store";
import { readSigned } from "@/lib/newsletter/tokens";
import { stateless, preference } from "@/lib/newsletter/transport.mjs";
import { redirect, token } from "@/lib/newsletter/http";
export async function GET(req: Request) {
  const finish = (s: string) => redirect("confirmed", s);
  try {
    if (stateless) {
      const result = readSigned(req, "confirm");
      if (!result.email) return finish(result.status);
      return finish(await preference(result.email, true));
    }
    const key = token(req),
      row = key && (await find("confirm_hash", key));
    if (!row || row.status !== "pending") return finish("invalid");
    if (row.expires <= Date.now()) return finish("expired");
    const result = await preference(row.email, true);
    if (result === "preferences") return finish(result);
    try {
      await save({ ...row, status: "confirmed", confirm_hash: null });
    } catch {
      const current = await find("email", row.email);
      if (current?.status !== "confirmed") await preference(row.email, false);
      return finish("error");
    }
    await record("confirmed", row.source).catch(() => {});
    return finish("ok");
  } catch {
    return finish("error");
  }
}
