import { inspectPreview, type PlacementReview } from "./dfm";
import { hasText } from "./templates";
import { compose, type Draft } from "./artwork";
import { geometry } from "./design";
import { studioFont } from "./render";
import type { PreparedPreview, PreviewJob } from "./preview.worker";
import type { PlateMaps } from "./surface";

export type PreviewFrame = {
  draft: Draft;
  b: ReturnType<typeof compose>;
  maps?: PlateMaps;
  review?: PlacementReview;
};
type Request = PreviewJob & {
  ready: (p: PreviewFrame) => void;
  failed: () => void;
  cancelled: boolean;
};

// Coalesce input while a frame is being prepared. A fast slider gesture
// cannot queue dozens of full-resolution texture sets in the worker.
export function previewQueue() {
  let worker: Worker | undefined,
    current: Request | undefined,
    pending: Request | undefined;
  let sync = typeof Worker === "undefined";

  async function local(request: Request) {
    const { draft } = request;
    try {
      const font = hasText(draft.design) ? await studioFont() : undefined;
      if (!request.cancelled) {
        const b = compose(draft, font);
        request.ready({
          draft,
          b,
          review: request.fab ? inspectPreview(b, request.fab) : undefined,
        });
      }
    } catch {
      if (!request.cancelled) request.failed();
    }
  }
  function finish(frame: PreparedPreview | null) {
    const request = current;
    current = undefined;
    if (request && !request.cancelled) {
      if (frame) {
        const { draft } = request;
        const { edge } = geometry(draft.design);
        request.ready({
          draft,
          b: { ...frame.board, edge },
          maps: frame.maps,
          review: frame.review,
        });
      } else void local(request);
    }
    pump();
  }
  function fallback() {
    sync = true;
    worker?.terminate();
    worker = undefined;
    finish(null);
  }
  function pump() {
    if (current || !pending) return;
    const request = pending;
    pending = undefined;
    if (request.cancelled) return;
    if (sync) {
      void local(request);
      return;
    }
    current = request;
    try {
      if (!worker) {
        worker = new Worker(new URL("./preview.worker.ts", import.meta.url), {
          type: "module",
        });
        worker.onmessage = ({ data }: MessageEvent<PreparedPreview | null>) =>
          finish(data);
        worker.onerror = (event) => {
          event.preventDefault();
          fallback();
        };
        worker.onmessageerror = fallback;
      }
      worker.postMessage({
        draft: request.draft,
        mode: request.mode,
        fab: request.fab,
      } satisfies PreviewJob);
    } catch {
      fallback();
    }
  }

  return {
    request(
      draft: Draft,
      mode: PreviewJob["mode"] | "poster",
      ready: Request["ready"],
      failed: Request["failed"],
      fab?: Request["fab"],
    ) {
      const request: Request = {
        draft,
        fab,
        mode: mode === "poster" ? "files" : mode,
        ready,
        failed,
        cancelled: false,
      };
      // Posters and the layer-only fallback don't require the 3D texture maps.
      if (mode === "poster") void local(request);
      else {
        pending = request;
        pump();
      }
      return () => {
        request.cancelled = true;
      };
    },
    dispose() {
      worker?.terminate();
      worker = undefined;
      current = undefined;
      pending = undefined;
    },
  };
}
