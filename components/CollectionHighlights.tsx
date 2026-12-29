import { CategoryTrendingStrip, pickCount } from "./CategoryTrendingStrip";
import { DemoStrip, demoCount } from "./DemoStrip";
import { HighlightsDisclosure } from "./HighlightsDisclosure";

export function CollectionHighlights({ group, category }: {
  group: string;
  category?: string;
}) {
  const picks = pickCount(group);
  const demos = category ? demoCount(category) : 0;
  if (!picks && !demos) return null;
  return (
    <HighlightsDisclosure picks={picks} demos={demos}>
      {group && <CategoryTrendingStrip group={group} />}
      {category && <DemoStrip category={category} />}
    </HighlightsDisclosure>
  );
}
