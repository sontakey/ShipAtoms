import { pillars } from "@/lib/pillars";
import styles from "./Pillar.module.css";
export function PillarBacklink({ path }: { path: string }) {
  const parent = pillars.find((p) => p.paths.includes(path));
  return parent ? (
    <aside className="wrap" data-parent-guide={parent.slug}>
      <a className={styles.parent} href={parent.href}>
        <small>Build guide</small>
        <strong>{parent.label}</strong>
        <span>{parent.takeaway}</span>
      </a>
    </aside>
  ) : null;
}
