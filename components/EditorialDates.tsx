import { pageDates } from "@/lib/pageDates";

export function EditorialDates({ path, label }: { path: string; label?: string }) {
  const dates = pageDates(path);
  if (!dates) throw Error("Missing editorial dates for " + path);
  const { publishedTime, modifiedTime } = dates;
  return (
    <>
      {label ? <time dateTime={publishedTime}>{label}</time> : (
        <small data-editorial-dates="">Published <time dateTime={publishedTime}>{publishedTime}</time></small>
      )}
      {modifiedTime !== publishedTime && (
        <small data-editorial-dates=""> · Updated <time dateTime={modifiedTime}>{modifiedTime}</time></small>
      )}
    </>
  );
}
