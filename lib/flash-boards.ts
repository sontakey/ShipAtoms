import hub from "@/data/flash-hub.json";
import { products } from "./bench";
export const flashBoards = hub.boards.map(
  ({ product, source, image, officialUrl, ...board }) => {
    const p = products.find((p) => p.slug === product);
    return {
      ...board,
      product,
      image: p?.image.path ?? image!,
      source: p?.image.sourceUrl ?? source!,
      officialUrl: p?.officialUrl ?? officialUrl!,
    };
  },
);
export type Board = (typeof flashBoards)[number];
