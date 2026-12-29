import weeks from "@/data/top/weeks.json";
export type Edition = {
  week: string;
  day: string;
  shortDays: number;
  longDays: number;
  items: {
    slug: string;
    name: string;
    repo: string;
    category: string;
    score: number;
    lesson: string;
    image: string;
    imageSource: string;
  }[];
};
export async function edition(week = weeks[0]): Promise<Edition | undefined> {
  if (!weeks.includes(week)) return;
  return (await import(`@/data/top/${week}.json`)).default;
}
export function award(week: string, slug: string) {
  const path = "/badge/top/" + slug + ".svg?week=" + week;
  const label = "ShipAtoms Top 10 - week of " + week;
  const link = "https://shipatoms.com/top/" + week + "?ref=leaderboard#" + slug;
  return {
    path,
    label,
    markdown:
      "[![" + label + "](https://shipatoms.com" + path + ")](" + link + ")",
  };
}
