"use client";
import { useEffect, useRef } from "react";
import styles from "./SearchSignal.module.css";

export function SearchSignal() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const icon = ref.current!;
    if (!window.IntersectionObserver) return;
    let visible = false;
    function sync() {
      icon.dataset.play = String(visible && !document.hidden);
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(icon);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return (
    <svg
      ref={ref}
      className={styles.signal}
      width="136"
      height="102"
      viewBox="0 0 136 102"
      aria-hidden="true"
    >
      <ellipse
        cx="64"
        cy="82"
        rx="53"
        ry="11"
        fill="currentColor"
        opacity=".07"
      />
      {[
        [29, 65],
        [46, 73],
        [63, 81],
        [80, 73],
        [97, 65],
        [63, 65],
        [46, 57],
        [80, 57],
        [63, 49],
      ].map(([x, y]) => (
        <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
          <path fill="#a8d6bc" d="M-8 0 0 4V11L-8 7Z" />
          <path fill="#528e76" d="M8 0 0 4V11L8 7Z" />
          <path fill="#d9f3df" d="M-8 0 0-4 8 0 0 4Z" />
        </g>
      ))}
      <g className={styles.head}>
        <path stroke="#599576" strokeWidth="3" d="M57 30V14" />
        <path fill="#ffa371" d="M52 9H62V19H52Z" />
        <path fill="#e1f4e5" d="M30 32 52 21 89 32 68 44Z" />
        <path fill="#86bb9e" d="M30 32 68 44V74L30 62Z" />
        <path fill="#508969" d="M68 44 89 32V62L68 74Z" />
        <g transform="matrix(1 .31 0 1 34 38)">
          <rect width="30" height="21" rx="5" fill="#103e35" />
          <path fill="#afffba" d="M6 6H11V14H6ZM19 6H24V14H19Z" />
        </g>
      </g>
      <g
        className={styles.lens}
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M100 54 113 68" />
        <circle cx="91" cy="44" r="14" fill="#befada" fillOpacity=".46" />
      </g>
    </svg>
  );
}
