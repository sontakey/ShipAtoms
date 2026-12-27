"use client";
import { useState } from "react";
type Node = {
  name: string;
  slug: string;
  owner: string;
  peers: [string, string, string][];
};
export default function AuthorMap({ nodes }: { nodes: Node[] }) {
  const [selected, set] = useState(
    nodes.findIndex((n) => n.slug === "peng-zhihui--holocubic"),
  );
  const node = nodes[selected] || nodes[0];
  return (
    <div className="atlas">
      <label>
        Explore a project
        <select value={selected} onChange={(e) => set(Number(e.target.value))}>
          {nodes.map((n, i) => (
            <option key={n.slug} value={i}>
              {n.owner} / {n.name}
            </option>
          ))}
        </select>
      </label>
      <div className="network" aria-live="polite">
        <div className="hub">
          <a href={"/authors/" + node.owner.toLowerCase()}>{node.owner}</a>
          <a href={"/projects/" + node.slug}>{node.name}</a>
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 100 200"
          preserveAspectRatio="none"
        >
          <path
            d="M0 100H50V33H100M50 100H100M50 100V167H100"
            fill="none"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="branches">
          {node.peers.map(([slug, repo, why]) => (
            <a key={slug} href={"/projects/" + slug}>
              {repo}
              <small>{why}</small>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
