"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./Footer.module.css";

export function FooterGroup({
  title,
  children,
  topic,
}: {
  title: ReactNode;
  children: ReactNode;
  topic?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const Heading = topic ? "h3" : "h2";
  return (
    <div className={styles.group}>
      <Heading>
        <span>{title}</span>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {title}
        </button>
      </Heading>
      <ul id={id} data-expanded={expanded}>
        {children}
      </ul>
    </div>
  );
}
