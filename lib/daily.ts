export const readableDay = (date: string, month: "long" | "short" = "long") =>
  new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
    month,
    day: "numeric",
    year: "numeric",
    timeZone: "America/Chicago",
  });
export const observed = (date: string) =>
  new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Chicago",
    timeZoneName: "short",
  });
export type PickPreview = {
  name: string;
  category: string;
  what: string;
  device: string | null;
  repo?: string;
  project?: string | null;
};
