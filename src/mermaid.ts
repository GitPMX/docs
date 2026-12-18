export interface MermaidValidationResult {
  valid: boolean;
  errors: string[];
}

const SUPPORTED_HEADERS = [
  /^flowchart\s+(LR|RL|TB|TD|BT)\b/,
  /^graph\s+(LR|RL|TB|TD|BT)\b/,
  /^sequenceDiagram\b/,
  /^stateDiagram-v2\b/,
  /^stateDiagram\b/,
  /^classDiagram\b/,
  /^erDiagram\b/,
];

const EDGE_PATTERN = /-->|-.->|==>|<-->|---/;

/**
 * Extracts all fenced `mermaid` code blocks from a Markdown document.
 */
export function extractMermaidBlocks(markdown: string): string[] {
  const blocks: string[] = [];
  const regex = /```mermaid[ \t]*\r?\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    const body = match[1]?.trim() ?? "";
    blocks.push(body);
  }
  return blocks;
}

function checkBalancedDelimiters(line: string): string | null {
  const pairs: Array<[string, string]> = [
    ["[", "]"],
    ["(", ")"],
    ["{", "}"],
  ];
  for (const [open, close] of pairs) {
    let depth = 0;
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"' && line[i - 1] !== "\\") {
        inQuotes = !inQuotes;
        continue;
      }
      if (!inQuotes) {
        if (ch === open) depth += 1;
        else if (ch === close) depth -= 1;
        if (depth < 0) return `Unmatched closing '${close}'`;
      }
    }
    if (inQuotes) return "Unclosed double quote";
    if (depth !== 0) return `Unclosed '${open}' delimiter`;
  }
  return null;
}

/**
 * Validates Mermaid diagram syntax structurally before browser or parser execution.
 */
export function validateMermaidSyntax(source: string): MermaidValidationResult {
  const errors: string[] = [];
  const trimmed = source.trim();
  if (!trimmed) {
    return { valid: false, errors: ["Mermaid block is empty."] };
  }

  if (/[\u2013\u2014]/.test(trimmed)) {
    errors.push("Mermaid diagram contains disallowed en/em dash characters.");
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("%%"));

  const header = lines[0];
  if (!header || !SUPPORTED_HEADERS.some((re) => re.test(header))) {
    errors.push(
      `Unsupported or missing Mermaid diagram header: "${header ?? ""}"`,
    );
    return { valid: false, errors };
  }

  const isFlowchart = /^flowchart\b|^graph\b/.test(header);
  let edgeCount = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (
      line.startsWith("subgraph ") ||
      line === "end" ||
      line.startsWith("classDef ") ||
      line.startsWith("class ") ||
      line.startsWith("style ") ||
      line.startsWith("linkStyle ") ||
      line.startsWith("direction ")
    ) {
      continue;
    }

    const delimiterIssue = checkBalancedDelimiters(line);
    if (delimiterIssue) {
      errors.push(`Line ${i + 1} (${line}): ${delimiterIssue}`);
    }

    if (isFlowchart) {
      if (EDGE_PATTERN.test(line)) {
        edgeCount += 1;
        if (/\|[^|]*$/.test(line.replace(/\|[^|]*\|/g, ""))) {
          errors.push(`Line ${i + 1} (${line}): Unclosed edge label pipe '|'`);
        }
      } else if (!/^[A-Za-z0-9_-]+(\[|\(|\{|$)/.test(line)) {
        errors.push(`Line ${i + 1} (${line}): Invalid flowchart statement.`);
      }
    }
  }

  if (isFlowchart && edgeCount === 0) {
    errors.push("Flowchart contains zero edges.");
  }

  return { valid: errors.length === 0, errors };
}
