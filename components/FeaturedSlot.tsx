import { featuredFor } from "@/lib/featured";
import styles from "./FeaturedSlot.module.css";

export function FeaturedSlot({ path }: { path: string }) {
  const item = featuredFor(path);
  if (!item) return null;
  return (
    <aside className={styles.slot}>
      <span>Featured</span>
      <a href={item.href} rel="sponsored nofollow noopener" data-featured={item.id}>
        {item.name}
      </a>
      <div>{item.description}</div>
    </aside>
  );
}
