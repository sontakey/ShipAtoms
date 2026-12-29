import { readFile, realpath } from "node:fs/promises";
import { join } from "node:path";
import { verifyDigest } from "@/lib/flash-validation";
import { pixelDirectory, releasePart } from "@/lib/flash";
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const part = query.size === 1 && releasePart(query.get("id") ?? "");
  if (!part) return new Response("Unknown firmware", { status: 404 });
  // Only a pinned release or official build can initiate a request. Never forward caller headers.
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(55000)]);
  const get = (url: string) =>
    fetch(url, {
      cache: "no-store",
      redirect: "manual",
      headers: { "Accept-Encoding": "identity" },
      signal,
    });
  try {
    let response: Response;
    if (part.url.startsWith(pixelDirectory)) {
      // Only releasePart can supply the exact versioned filename. Reject symlinks too.
      const path = join(
        process.cwd(),
        "public/flash/firmware/app-pixels",
        part.url.slice(pixelDirectory.length),
      );
      if ((await realpath(path)) !== path) throw Error();
      const bytes = new Uint8Array(await readFile(path));
      await verifyDigest(bytes, part);
      response = new Response(bytes);
    } else {
      response = await get(part.url);
    }
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = new URL(response.headers.get("location") ?? "");
      await response.body?.cancel();
      if (
        new URL(part.url).origin !== "https://github.com" ||
        location.origin !== "https://release-assets.githubusercontent.com" ||
        location.username ||
        location.password
      )
        throw Error();
      response = await get(location.href);
    }
    // Some CDNs still use gzip. Fetch yields decoded bytes, while Content-Length
    // describes the transfer. The stream always enforces the decoded size.
    const encoding = response.headers.get("content-encoding");
    const length =
      !encoding || encoding === "identity"
        ? response.headers.get("content-length")
        : null;
    if (
      response.status !== 200 ||
      !response.body ||
      (length !== null && Number(length) !== part.size)
    ) {
      await response.body?.cancel();
      throw Error();
    }
    let bytes = 0;
    const stream = response.body.pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          bytes += chunk.length;
          if (bytes > part.size) throw Error("Unexpected asset length");
          controller.enqueue(chunk);
        },
        flush() {
          if (bytes !== part.size) throw Error("Incomplete firmware");
        },
      }),
    );
    return new Response(stream, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition":
          'attachment; filename="' +
          part.id +
          (part.role === "archive" ? '.zip"' : '.bin"'),
        "Cache-Control": "no-store, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(
      "Release unavailable. Check the upstream release or try again later.",
      { status: 502 },
    );
  }
}
