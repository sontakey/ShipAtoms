export function Bookmark({ saved = false }: { saved?: boolean }) {
  return (
    <span className="bookmark" aria-hidden="true">
      <svg width="16" height="18" viewBox="0 0 16 18">
        <path
          d="M3 2h10v14l-5-3-5 3Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.5"
          fill={saved ? "currentColor" : "none"}
        />
      </svg>
    </span>
  );
}

export function SaveCard({
  path,
  name,
  children,
}: {
  path: string;
  name: string;
  children: React.ReactNode;
}) {
  if (!path.startsWith("/projects/")) return <>{children}</>;
  const label = "Save " + name + " to workbench";
  return (
    <div className="save-preview">
      {children}
      <button
        type="button"
        className="card-save"
        data-save={path}
        aria-pressed="false"
        aria-label={label}
        title={label}
      >
        <Bookmark />
      </button>
    </div>
  );
}
