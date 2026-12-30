export function paperUrl(id: string) {
  if (id.startsWith("https://")) return id;
  return (
    (id.startsWith("10.") ? "https://doi.org/" : "https://arxiv.org/abs/") + id
  );
}
