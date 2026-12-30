import { pillars } from "@/lib/pillars";
import styles from "./Pillar.module.css";
export function PillarBacklink({ path }: { path: string }) {
  const parent = pillars.find((p) => p.paths.includes(path));
  return parent ? (
    <aside className="wrap" data-parent-guide={parent.slug}>
      <a className={styles.parent} href={parent.href}>
        <small>Explore the full guide</small>
        <strong>{parent.label}</strong>
        <span>{parent.summary}</span>
      </a>
    </aside>
  ) : null;
}
