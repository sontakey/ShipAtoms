import type { Metadata } from "next";
import type { Design } from "./design";
import {
  designOgImageUrl,
  designShareUrl,
  designSummary,
  studioPath,
} from "./share";

export function sharedMetadata(d: Design, code: string) {
  const { title, description } = designSummary(d);
  const image = designOgImageUrl(d, undefined, code);
  return {
    title,
    description,
    alternates: { canonical: studioPath },
    robots: { index: false, follow: true },
    referrer: "same-origin",
    openGraph: {
      type: "website",
      url: designShareUrl(d, undefined, undefined, code),
      title,
      description,
      siteName: "ShipAtoms",
      images: [
        { url: image, type: "image/png", width: 1200, height: 630, alt: title },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  } satisfies Metadata;
}
