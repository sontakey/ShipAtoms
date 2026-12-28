import labels from "@/data/category-freshness.json";
import styles from "./CategoryTrendingStrip.module.css";
const stamps: Record<string, string> = labels;
export function FreshnessBadge({
  href,
  fallback,
}: {
  href: string;
  fallback?: string;
}) {
  const text = stamps[href] ?? fallback;
  return text ? <span className={styles.badge}>{text}</span> : null;
}
