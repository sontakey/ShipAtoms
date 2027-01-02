// Keep the return path local even if a downstream component decodes it again.
export function safeReturn(value: string) {
  return (
    /^\/(?!\/)[a-zA-Z0-9_./~-]*(?:\?[a-zA-Z0-9_=&.-]*)?(?:#[a-zA-Z0-9_-]+)?$/.test(
      value,
    ) &&
    !value.includes("..") &&
    !value.includes("//") &&
    !/[\r\n]/.test(value)
  );
}
export function invalidReturn(params: URLSearchParams) {
  const values = params.getAll("redirect_url");
  return values.length > 1 || values.some((v) => !safeReturn(v));
}
export function sameOriginJson(req: Request) {
  const host = req.headers.get("host");
  if (
    !host ||
    !/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(
      req.headers.get("content-type") || "",
    )
  )
    return false;
  const expected = new URL(req.url).protocol + "//" + host;
  const origin = req.headers.get("origin");
  const ref = req.headers.get("referer");
  if (!origin && !ref) return false;
  try {
    return (
      (origin === null || origin === expected) &&
      (ref === null || new URL(ref).origin === expected)
    );
  } catch {
    return false;
  }
}

export function saveError(error: unknown) {
  const message =
    error instanceof Error &&
    /^(Storage full|Limit reached)/.test(error.message)
      ? error.message
      : "Check your selection.";
  return Response.json({ message }, { status: 400 });
}
