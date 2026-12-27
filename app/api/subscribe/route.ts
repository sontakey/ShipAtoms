export async function POST(req: Request) {
  const reply = (message: string, status: number) =>
    Response.json({ message }, { status });
  if (process.env.NEWSLETTER_MODE)
    return reply("Use the Field Notes signup form.", 410);
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return reply("Enter a valid email address.", 400);
  const url = process.env.SUBSCRIBE_WEBHOOK_URL;
  if (!url || !url.startsWith("https://"))
    return reply("Signups are not configured.", 503);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      signal: AbortSignal.timeout(6000),
      redirect: "error",
    });
    if (response.ok) return reply("Signup request received.", 200);
  } catch { /* Fall through to the error response. */ }
  return reply("Could not send your request. Try again later.", 502);
}
