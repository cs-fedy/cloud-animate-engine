import type { ArchitectureDocument, ArchitectureNode } from "../architecture";

const defaultNodeSize = {
  width: 170,
  height: 86
};

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const nodeCenter = (node: ArchitectureNode) => ({
  x: node.position.x + (node.size?.width ?? defaultNodeSize.width) / 2,
  y: node.position.y + (node.size?.height ?? defaultNodeSize.height) / 2
});

export const generateArchitectureSvg = (document: ArchitectureDocument) => {
  const width = Math.max(
    1100,
    ...document.nodes.map(
      (node) => node.position.x + (node.size?.width ?? defaultNodeSize.width) + 80
    ),
    ...document.groups.map((group) => group.position.x + group.size.width + 80)
  );
  const height = Math.max(
    700,
    ...document.nodes.map(
      (node) => node.position.y + (node.size?.height ?? defaultNodeSize.height) + 120
    ),
    ...document.groups.map((group) => group.position.y + group.size.height + 80)
  );
  const nodesById = new Map(document.nodes.map((node) => [node.id, node]));

  const groups = document.groups
    .map(
      (group) => `
  <rect x="${group.position.x}" y="${group.position.y}" width="${group.size.width}" height="${group.size.height}" rx="8" fill="${group.accent}" fill-opacity="0.05" stroke="${group.accent}" stroke-width="2" stroke-dasharray="8 7" />
  <text x="${group.position.x + 16}" y="${group.position.y + 26}" fill="#334155" font-size="13" font-weight="700">${escapeXml(group.title)}</text>`
    )
    .join("");

  const edges = document.edges
    .map((edge) => {
      const source = nodesById.get(edge.sourceId);
      const target = nodesById.get(edge.targetId);

      if (!source || !target) {
        return "";
      }

      const start = nodeCenter(source);
      const end = nodeCenter(target);
      const labelPosition = edge.labelPosition ?? {
        x: (start.x + end.x) / 2 - 62,
        y: (start.y + end.y) / 2 - 16
      };

      const markerEnd =
        edge.markerEnd && edge.markerEnd !== "none"
          ? ` marker-end="url(#${edge.markerEnd})"`
          : "";
      const markerStart =
        edge.markerStart && edge.markerStart !== "none"
          ? ` marker-start="url(#${edge.markerStart}-start)"`
          : "";

      return `
  <line x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" stroke="#475569" stroke-width="2"${markerEnd}${markerStart} />
  <rect x="${labelPosition.x}" y="${labelPosition.y}" width="124" height="28" rx="6" fill="#ffffff" stroke="#e2e8f0" />
  <text x="${labelPosition.x + 62}" y="${labelPosition.y + 20}" fill="#334155" font-size="12" text-anchor="middle">${escapeXml(edge.label)}</text>`;
    })
    .join("");

  const nodes = document.nodes
    .map((node) => {
      const size = node.size ?? defaultNodeSize;

      return `
  <rect x="${node.position.x}" y="${node.position.y}" width="${size.width}" height="${size.height}" rx="8" fill="#ffffff" stroke="#cbd5e1" />
  <rect x="${node.position.x + 14}" y="${node.position.y + 18}" width="42" height="42" rx="7" fill="${node.accent}" />
  <text x="${node.position.x + 35}" y="${node.position.y + 44}" fill="#ffffff" font-size="10" font-weight="700" text-anchor="middle">${escapeXml(node.provider)}</text>
  <text x="${node.position.x + 70}" y="${node.position.y + 36}" fill="#0f172a" font-size="14" font-weight="700">${escapeXml(node.label)}</text>
  <text x="${node.position.x + 70}" y="${node.position.y + 56}" fill="#64748b" font-size="12">${escapeXml(node.category)}</text>`;
    })
    .join("");

  const annotations = document.annotations
    .map(
      (annotation) => `
  <rect x="${annotation.position.x}" y="${annotation.position.y}" width="210" height="58" rx="8" fill="#fffbeb" stroke="#fcd34d" />
  <text x="${annotation.position.x + 12}" y="${annotation.position.y + 32}" fill="#78350f" font-size="12">${escapeXml(annotation.text)}</text>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <marker id="arrow" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 z" fill="#475569" />
    </marker>
    <marker id="arrow-start" markerWidth="8" markerHeight="8" refX="0" refY="4" orient="auto">
      <path d="M 8 0 L 0 4 L 8 8 z" fill="#475569" />
    </marker>
    <marker id="circle" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
      <circle cx="4" cy="4" r="3" fill="#475569" />
    </marker>
    <marker id="circle-start" markerWidth="8" markerHeight="8" refX="0" refY="4" orient="auto">
      <circle cx="4" cy="4" r="3" fill="#475569" />
    </marker>
    <marker id="diamond" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
      <path d="M 0 4 L 4 0 L 8 4 L 4 8 z" fill="#475569" />
    </marker>
    <marker id="diamond-start" markerWidth="8" markerHeight="8" refX="0" refY="4" orient="auto">
      <path d="M 0 4 L 4 0 L 8 4 L 4 8 z" fill="#475569" />
    </marker>
  </defs>
  <rect width="100%" height="100%" fill="#f8fafc" />
${groups}
${edges}
${annotations}
${nodes}
</svg>`;
};
