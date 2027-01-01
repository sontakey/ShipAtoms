import january2027 from "@/data/picks/2027-01.json";
import december2026 from "@/data/picks/2026-12.json";

export const picks = january2027;

// Stage an edition here before switching the current import.
export function previousEditions(currentMonth: string) {
  return [december2026].filter(({ month }) => month < currentMonth);
}

export const archives = previousEditions(picks.month);
