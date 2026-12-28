import {
  APP_ORIGIN,
  BRAND_NAME,
  CONTACT_EMAIL,
  CREATOR_NAME,
  CREATOR_URL,
  DOC_SECTIONS,
  DOCS_ORIGIN,
  GITHUB_DOCS_URL,
  PRIVACY_URL,
  TERMS_URL,
  canonicalDocUrl,
  markdownMirrorUrl,
  type DocPageSpec,
} from "./docs-config";
import type { ParsedDoc } from "./markdoc";

export interface CompiledDocRecord {
  spec: DocPageSpec;
  parsed: ParsedDoc;
  rawMarkdown: string;
}

export function buildLlmsTxt(records: readonly CompiledDocRecord[]): string {
  const lines: string[] = [
    `# ${BRAND_NAME} Docs`,
    "",
    `> Official public documentation for ${BRAND_NAME} (${APP_ORIGIN}): Deterministic checks first. Optional AI second.`,
    `> Docs Base URL: ${DOCS_ORIGIN}`,
    `> Creator: [${CREATOR_NAME}](${CREATOR_URL})`,
    `> Contact: ${CONTACT_EMAIL}`,
    "",
  ];

  for (const section of DOC_SECTIONS) {
    const sectionDocs = records.filter((item) => item.spec.section === section);
    if (sectionDocs.length === 0) continue;
    lines.push(`## ${section}`);
    for (const doc of sectionDocs) {
      lines.push(
        `- [${doc.parsed.frontmatter.title}](${markdownMirrorUrl(doc.spec.mdOut)}): ${doc.parsed.frontmatter.description}`,
      );
    }
    lines.push("");
  }

  lines.push("## Optional");
  lines.push(
    `- [Full Documentation Markdown Bundle](${DOCS_ORIGIN}/llms-full.txt): Single-file clean Markdown export of every documentation guide.`,
  );
  lines.push(`- [GitPMX App](${APP_ORIGIN}): Public Beta specification and decision ledger workspace.`);
  lines.push(`- [Public Issue Tracker](${GITHUB_DOCS_URL}): Public documentation repository and issue tracker.`);
  lines.push(`- [Terms of Service](${TERMS_URL}): Public Beta terms of use.`);
  lines.push(`- [Privacy Policy](${PRIVACY_URL}): Data handling and consent disclosures.`);

  return `${lines.join("\n")}\n`;
}

export function buildLlmsFullTxt(records: readonly CompiledDocRecord[]): string {
  const blocks = records.map((doc) => {
    const canonical = canonicalDocUrl(doc.spec.routePath);
    const mdUrl = markdownMirrorUrl(doc.spec.mdOut);
    return [
      `# ${doc.parsed.frontmatter.title}`,
      "",
      `- Canonical URL: ${canonical}`,
      `- Markdown Mirror: ${mdUrl}`,
      `- Audience: ${doc.parsed.frontmatter.audience}`,
      `- Updated: ${doc.parsed.frontmatter.updated}`,
      `- Summary: ${doc.parsed.frontmatter.description}`,
      "",
      doc.parsed.bodyMarkdown,
    ].join("\n");
  });

  const header = [
    `# ${BRAND_NAME} Full Documentation Reference`,
    "",
    `> Source: ${DOCS_ORIGIN}`,
    `> Application: ${APP_ORIGIN}`,
    `> Creator: [${CREATOR_NAME}](${CREATOR_URL})`,
    "",
    "---",
    "",
  ].join("\n");

  return `${header}${blocks.join("\n\n---\n\n")}\n`;
}

export function buildSitemapXml(records: readonly CompiledDocRecord[]): string {
  const urls = records
    .map((doc) => {
      const loc = canonicalDocUrl(doc.spec.routePath);
      const priority = doc.spec.routePath === "/" ? "1.0" : "0.8";
      return [
        "  <url>",
        `    <loc>${loc}</loc>`,
        `    <lastmod>${doc.parsed.frontmatter.updated}</lastmod>`,
        "    <changefreq>weekly</changefreq>",
        `    <priority>${priority}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildRobotsTxt(): string {
  return `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${DOCS_ORIGIN}/sitemap.xml
`;
}
