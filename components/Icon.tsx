// GitHub mark from simple-icons.
const githubPath =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";
const paths = {
  author: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 5 0 0 1 16 0v2z",
  website:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  twitter: "M3 3h5l13 18h-5zM21 3l-7.5 8M3 21l7.5-8",
  demo: "M3 3h18v15H3zM8 22h8M12 18v4M10 7l5 3.5-5 3.5z",
  pcb: "M3 3h18v18H3zM3 8h5l3 3h4M8 21v-5l3-3M16 3v4M16 16h5",
  buy: "M2 3h3l3 13h11l3-10H6M11 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  chip: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  docs: "M4 2h11l5 5v15H4zM14 2v6h6M8 12h8m-8 5h6",
  video: "M3 5h18v14H3zM10 9l5 3-5 3z",
  model: "M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10",
  license: "M12 3v17m-6 1h12M3 6h18M6 6l-4 9q4 4 8 0zm12 0-4 9q4 4 8 0z",
  download: "M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5",
  fab: "M3 21V10l6-4v5l6-4v5h3V3h3v18zM7 16v1m5-1v1m5-1v1",
  map: "M9 3H3v6h6zM21 15h-6v6h6zM9 6h9v9M6 9v9h9",
  external: "M14 3h7v7M21 3 10 14M10 5H3v16h16v-7",
};
export function Icon({ kind }: { kind: keyof typeof paths | "github" }) {
  return (
    <svg
      width="19"
      height="19"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={kind === "github" ? "currentColor" : "none"}
      stroke={kind === "github" ? "none" : "currentColor"}
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={kind === "github" ? githubPath : paths[kind]} />
    </svg>
  );
}
