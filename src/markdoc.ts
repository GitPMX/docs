import Markdoc, { type Config, type Node, type RenderableTreeNode } from "@markdoc/markdoc";
import yaml from "js-yaml";
import { validateMermaidSyntax } from "./mermaid";

export interface DocFrontmatter {
  title: string;
  description: string;
  audience: string;
  updated: string;
}

export interface TocHeading {
  level: 2 | 3;
  id: string;
  text: string;
}

export interface ParsedDoc {
  frontmatter: DocFrontmatter;
  bodyMarkdown: string;
  html: string;
  headings: TocHeading[];
  hasMermaid: boolean;
  mermaidBlocks: string[];
  validationErrors: string[];
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function extractInlineText(node: Node): string {
  if (typeof node.attributes?.content === "string") {
    return node.attributes.content;
  }
  return node.children.map((child) => extractInlineText(child)).join("");
}

export function splitFrontmatter(rawMarkdown: string): {
  frontmatter: DocFrontmatter;
  bodyMarkdown: string;
} {
  const match = rawMarkdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error("Missing YAML frontmatter delimited by --- lines.");
  }

  const rawYaml = match[1] ?? "";
  const bodyMarkdown = (match[2] ?? "").trim();
  const parsed = yaml.load(rawYaml);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("YAML frontmatter must be a key-value mapping.");
  }

  const record = parsed as Record<string, unknown>;
  const requiredFields = ["title", "description", "audience", "updated"] as const;
  for (const field of requiredFields) {
    const val = record[field];
    if (typeof val !== "string" || val.trim().length === 0) {
      throw new Error(`Frontmatter field "${field}" must be a non-empty string.`);
    }
  }

  const updated = String(record.updated).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) {
    throw new Error(`Frontmatter "updated" must be YYYY-MM-DD, received "${updated}".`);
  }

  return {
    frontmatter: {
      title: String(record.title).trim(),
      description: String(record.description).trim(),
      audience: String(record.audience).trim(),
      updated,
    },
    bodyMarkdown,
  };
}

function createMarkdocConfig(
  headings: TocHeading[],
  mermaidBlocks: string[],
  seenSlugs: Map<string, number>,
): Config {
  return {
    nodes: {
      document: {
        render: "article",
        children: ["heading", "paragraph", "image", "list", "blockquote", "fence", "hr", "table", "tag"],
        transform(node, config) {
          return new Markdoc.Tag("article", { class: "doc-prose" }, node.transformChildren(config));
        },
      },
      heading: {
        children: ["inline"],
        attributes: {
          level: { type: Number, required: true, default: 1 },
        },
        transform(node, config) {
          const level = Number(node.attributes.level ?? 1);
          const rawText = extractInlineText(node).trim();
          const baseSlug = slugifyHeading(rawText) || "section";
          const count = seenSlugs.get(baseSlug) ?? 0;
          seenSlugs.set(baseSlug, count + 1);
          const id = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;

          if (level === 2 || level === 3) {
            headings.push({ level, id, text: rawText });
          }

          const children = node.transformChildren(config);
          return new Markdoc.Tag(`h${level}`, { id }, children);
        },
      },
      fence: {
        attributes: {
          content: { type: String, render: false, required: true },
          language: { type: String },
        },
        transform(node) {
          const language = String(node.attributes.language ?? "text").trim().toLowerCase() || "text";
          const content = String(node.attributes.content ?? "").replace(/\r\n/g, "\n").trimEnd();

          if (language === "mermaid") {
            const check = validateMermaidSyntax(content);
            if (!check.valid) {
              throw new Error(`Invalid Mermaid diagram: ${check.errors.join(" ")}`);
            }
            mermaidBlocks.push(content);
            return new Markdoc.Tag("div", { class: "mermaid-card" }, [
              new Markdoc.Tag("div", { class: "mermaid-card-head" }, [
                new Markdoc.Tag("span", {}, ["Architecture Diagram"]),
                new Markdoc.Tag("span", { class: "mermaid-badge" }, ["Mermaid"]),
              ]),
              new Markdoc.Tag(
                "pre",
                {
                  class: "mermaid",
                  "data-mermaid-src": content,
                  role: "region",
                  "aria-label": "Scrollable architecture diagram",
                  tabindex: "0",
                },
                [content],
              ),
            ]);
          }

          return new Markdoc.Tag("div", { class: "code-card" }, [
            new Markdoc.Tag("div", { class: "code-card-head" }, [
              new Markdoc.Tag("span", { class: "code-lang" }, [language]),
              new Markdoc.Tag(
                "button",
                {
                  type: "button",
                  class: "copy-code-btn",
                  "data-copy-code": "true",
                },
                ["Copy"],
              ),
            ]),
            new Markdoc.Tag("pre", {}, [
              new Markdoc.Tag("code", { class: `language-${language}` }, [content]),
            ]),
          ]);
        },
      },
      table: {
        transform(node, config) {
          const children = node.transformChildren(config);
          return new Markdoc.Tag("div", { class: "table-wrap" }, [
            new Markdoc.Tag("table", {}, children),
          ]);
        },
      },
      link: {
        children: ["strong", "em", "s", "code", "text", "tag"],
        attributes: {
          href: { type: String, required: true },
          title: { type: String },
        },
        transform(node, config) {
          const href = String(node.attributes.href ?? "");
          const title = node.attributes.title ? String(node.attributes.title) : undefined;
          const isExternal = /^https?:\/\//i.test(href);
          const attrs: Record<string, string> = { href };
          if (title) attrs.title = title;
          if (isExternal) {
            attrs.target = "_blank";
            attrs.rel = "noopener noreferrer";
          }
          return new Markdoc.Tag("a", attrs, node.transformChildren(config));
        },
      },
    },
  };
}

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

function renderMarkdocNode(node: RenderableTreeNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return escapeHtml(String(node));
  }
  if (Array.isArray(node)) {
    return node.map((child) => renderMarkdocNode(child)).join("");
  }
  if (!Markdoc.Tag.isTag(node)) {
    return "";
  }

  const tag = node.name;
  const attrs = Object.entries(node.attributes ?? {})
    .filter(([, val]) => val !== undefined && val !== null && val !== false)
    .map(([key, val]) => {
      if (val === true) return ` ${key}`;
      return ` ${key}="${escapeHtml(String(val))}"`;
    })
    .join("");

  if (VOID_TAGS.has(tag)) {
    return `<${tag}${attrs} />`;
  }

  const inner = node.children.map((child) => renderMarkdocNode(child)).join("");

  if (/^h[23]$/.test(tag) && typeof node.attributes?.id === "string") {
    const id = escapeHtml(node.attributes.id);
    return `<${tag}${attrs}>${inner}<a class="heading-anchor" href="#${id}" aria-label="Link to section">#</a></${tag}>`;
  }

  return `<${tag}${attrs}>${inner}</${tag}>`;
}

/**
 * Parses YAML frontmatter, validates Markdoc AST, and renders clean HTML.
 */
export function compileMarkdocDocument(rawMarkdown: string): ParsedDoc {
  const { frontmatter, bodyMarkdown } = splitFrontmatter(rawMarkdown);
  const ast = Markdoc.parse(bodyMarkdown);
  const headings: TocHeading[] = [];
  const mermaidBlocks: string[] = [];
  const seenSlugs = new Map<string, number>();
  const config = createMarkdocConfig(headings, mermaidBlocks, seenSlugs);

  const validation = Markdoc.validate(ast, config);
  const validationErrors = validation
    .filter((item) => item.error.level === "error" || item.error.level === "critical")
    .map((item) => `Line ${item.lines?.[0] ?? "?"}: ${item.error.message}`);

  if (validationErrors.length > 0) {
    throw new Error(`Markdoc validation failed:\n${validationErrors.join("\n")}`);
  }

  const transformed = Markdoc.transform(ast, config);
  const html = renderMarkdocNode(transformed);

  return {
    frontmatter,
    bodyMarkdown,
    html,
    headings,
    hasMermaid: mermaidBlocks.length > 0,
    mermaidBlocks,
    validationErrors,
  };
}
