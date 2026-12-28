import { Copy } from "./Copy";
export function CodeBlock({
  text,
  label = "Code",
}: {
  text: string;
  label?: string;
}) {
  return (
    <div className="reading-code">
      <div>
        <span>{label}</span>
        <Copy value={text} label="Copy code" />
      </div>
      <pre tabIndex={0} aria-label={label}>
        <code>{text}</code>
      </pre>
    </div>
  );
}
