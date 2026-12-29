import { CategoryTrendingStrip, pickCount } from "./CategoryTrendingStrip";
import { DemoStrip, hasCategoryDemo } from "./DemoStrip";
import { HighlightsDisclosure } from "./HighlightsDisclosure";

export function CollectionHighlights({ group, category }: {
  group: string;
  category?: string;
}) {
  const picks = pickCount(group);
  const demos = category && hasCategoryDemo(category) ? 1 : 0;
  if (!picks && !demos) return null;
  return (
    <HighlightsDisclosure picks={picks} demos={demos}>
      {group && <CategoryTrendingStrip group={group} />}
      {category && <DemoStrip preview category={category} />}
    </HighlightsDisclosure>
  );
}
