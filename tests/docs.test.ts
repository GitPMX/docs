// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, relative, resolve } from "node:path";
import mermaid from "mermaid";
import { beforeAll, describe, expect, it } from "vitest";
import { buildDocsSite, CONTENT_DIR, DIST_DIR, PUBLIC_DIR, ROOT_DIR, SRC_DIR } from "../scripts/build";
import { DOC_PAGES, canonicalDocUrl, markdownMirrorUrl } from "../src/docs-config";
import { compileMarkdocDocument } from "../src/markdoc";
import { extractMermaidBlocks, validateMermaidSyntax } from "../src/mermaid";

const TEXT_EXTENSIONS = new Set([
  ".md",
  ".html",
  ".txt",
  ".xml",
  ".css",
  ".ts",
  ".js",
  ".json",
  ".jsonc",
  ".svg",
  "",
]);

function walkFiles(dirPath: string): string[] {
  if (!existsSync(dirPath)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
    const full = resolve(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function isTextFile(filePath: string): boolean {
  const ext = extname(filePath).toLowerCase();
  return TEXT_EXTENSIONS.has(ext);
}

const FORBIDDEN_DASH_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "em dash (U+2014)", regex: /\u2014/ },
  { name: "en dash (U+2013)", regex: /\u2013/ },
  { name: "HTML entity &mdash;", regex: /&mdash;|&#8212;|&#x2014;/i },
  { name: "HTML entity &ndash;", regex: /&ndash;|&#8211;|&#x2013;/i },
];

const FORBIDDEN_INTERNAL_AND_SECRET_RULES: Array<{ name: string; regex: RegExp }> = [
  { name: "Windows drive path", regex: /[A-Za-z]:\\Users\\|[A-Za-z]:\\dev\\/i },
  { name: "Supabase project ref", regex: new RegExp(["tgcx", "wkfu", "unqq", "apjo", "nsub"].join(""), "i") },
  { name: "Google Tag Manager ID", regex: /\bGTM-[A-Z0-9]+\b/ },
  { name: "Internal Slice reference", regex: /\bslice\s*\d+\b/i },
  { name: "Internal IIT Kharagpur reference", regex: /\biit\s*kharagpur\b/i },
  { name: "Internal EPGC reference", regex: /\bepgc\b/i },
  { name: "Internal Woxsen reference", regex: /\bwoxsen\b/i },
  { name: "Internal machine nickname Dudu", regex: /\bdudu\b/i },
  { name: "Internal machine nickname Bubu", regex: /\bbubu\b/i },
  { name: "Internal Antigravity reference", regex: /\bantigravity\b/i },
  { name: "Internal updates domain", regex: /\bupdates\.gitpmx\.com\b/i },
  { name: "Internal Bitwarden reference", regex: /\bbitwarden\b/i },
  { name: "Internal Bigin reference", regex: /\bbigin\b/i },
  { name: "Personal domain saimadugula.com", regex: /\bsaimadugula\.com\b/i },
  {
    name: "Env var or secret prefix",
    regex: new RegExp(
      [
        "\\b(?:",
        "VITE_[A-Z0-9_]+|",
        "SUPABASE_SERVICE_ROLE_KEY|",
        "RESEND_API_KEY|",
        "GEMINI_API_KEY|",
        "OPENROUTER_API_KEY|",
        "CRON_SECRET|",
        "UNSUBSCRIBE_SECRET|",
        "POSTHOG_KEY|",
        "whsec_[A-Za-z0-9]+|",
        "sbp_[A-Za-z0-9]+|",
        "AIza[0-9A-Za-z_-]{10,}",
        ")\\b",
      ].join(""),
    ),
  },
];

const WARRANTY_HYPE_RULES: Array<{ name: string; regex: RegExp }> = [
  { name: "warranty/guarantee claim", regex: /\bguarantees?\b|\bguaranteed\b|\bwarrant(?:y|ies)?\b/i },
  { name: "absolute percentage claim", regex: /\b100%\b/ },
  { name: "absolute temporal claim", regex: /\bforever\b|\balways\b/i },
  { name: "absolute reliability claim", regex: /\bnever fails\b|\bzero risk\b|\bbug-free\b|\btamper-proof\b|\bunbreakable\b/i },
];

describe("docs.gitpmx.com build, Markdoc, Mermaid, AEO/SEO, and hygiene gates", () => {
  beforeAll(() => {
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
    buildDocsSite();
  });

  it("covers every Markdown file in content/ and validates all 5 Markdoc pages with zero errors", () => {
    const diskContentFiles = walkFiles(CONTENT_DIR)
      .map((file) => relative(CONTENT_DIR, file).replace(/\\/g, "/"))
      .sort();
    const configuredFiles = DOC_PAGES.map((p) => p.sourceFile).sort();
    expect(diskContentFiles).toEqual(configuredFiles);
    expect(DOC_PAGES).toHaveLength(5);

    for (const page of DOC_PAGES) {
      const raw = readFileSync(resolve(CONTENT_DIR, page.sourceFile), "utf8");
      const compiled = compileMarkdocDocument(raw);
      expect(compiled.validationErrors).toEqual([]);
      expect(compiled.frontmatter.title.length).toBeGreaterThan(2);
      expect(compiled.frontmatter.description.length).toBeGreaterThan(15);
      expect(compiled.frontmatter.audience.length).toBeGreaterThan(3);
      expect(compiled.frontmatter.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(compiled.html.length).toBeGreaterThan(100);
    }
  });

  it("validates every fenced Mermaid diagram with both structural rules and mermaid.parse()", async () => {
    let totalDiagrams = 0;

    for (const page of DOC_PAGES) {
      const raw = readFileSync(resolve(CONTENT_DIR, page.sourceFile), "utf8");
      const blocks = extractMermaidBlocks(raw);
      for (const block of blocks) {
        totalDiagrams += 1;
        const structural = validateMermaidSyntax(block);
        expect(structural.valid, structural.errors.join("; ")).toBe(true);

        const parsed = await mermaid.parse(block);
        expect(parsed).toBeTruthy();
      }
    }

    expect(totalDiagrams).toBeGreaterThanOrEqual(1);
  });

  it("emits HTML pages, raw .md mirrors, fonts, llms.txt, llms-full.txt, sitemap.xml, and robots.txt", () => {
    const requiredArtifacts = [
      "index.html",
      "404.html",
      "styles.css",
      "favicon.svg",
      "_headers",
      "fonts/SpaceGrotesk-VariableFont_wght.ttf",
      "fonts/OFL.txt",
      "llms.txt",
      "llms-full.txt",
      "sitemap.xml",
      "robots.txt",
    ];

    for (const relPath of requiredArtifacts) {
      const fullPath = resolve(DIST_DIR, relPath);
      expect(existsSync(fullPath), `Missing dist artifact: ${relPath}`).toBe(true);
      expect(statSync(fullPath).size, `Empty dist artifact: ${relPath}`).toBeGreaterThan(0);
    }

    const llmsTxt = readFileSync(resolve(DIST_DIR, "llms.txt"), "utf8");
    const llmsFullTxt = readFileSync(resolve(DIST_DIR, "llms-full.txt"), "utf8");
    const sitemapXml = readFileSync(resolve(DIST_DIR, "sitemap.xml"), "utf8");
    const robotsTxt = readFileSync(resolve(DIST_DIR, "robots.txt"), "utf8");

    expect(robotsTxt).toContain("User-agent: GPTBot");
    expect(robotsTxt).toContain("User-agent: OAI-SearchBot");
    expect(robotsTxt).toContain("User-agent: ClaudeBot");
    expect(robotsTxt).toContain("User-agent: PerplexityBot");
    expect(robotsTxt).toContain("User-agent: Google-Extended");
    expect(robotsTxt).toContain("Sitemap: https://docs.gitpmx.com/sitemap.xml");

    for (const page of DOC_PAGES) {
      const htmlPath = resolve(DIST_DIR, page.htmlOut);
      const mdMirrorPath = resolve(DIST_DIR, page.mdOut);
      expect(existsSync(htmlPath), `Missing HTML: ${page.htmlOut}`).toBe(true);
      expect(existsSync(mdMirrorPath), `Missing MD mirror: ${page.mdOut}`).toBe(true);

      const html = readFileSync(htmlPath, "utf8");
      const mdMirror = readFileSync(mdMirrorPath, "utf8");
      const sourceRaw = readFileSync(resolve(CONTENT_DIR, page.sourceFile), "utf8");
      expect(mdMirror).toBe(sourceRaw);

      const canonical = canonicalDocUrl(page.routePath);
      const mdUrl = markdownMirrorUrl(page.mdOut);

      expect(html).toContain('<html lang="en" class="dark" style="color-scheme: dark">');
      expect(html).toContain(
        '<link rel="preload" href="/fonts/SpaceGrotesk-VariableFont_wght.ttf" as="font" type="font/ttf" crossorigin="anonymous" />',
      );
      expect(html).toContain(`<link rel="canonical" href="${canonical}" />`);
      expect(html).toContain(`<link rel="alternate" type="text/markdown" href="${mdUrl}" />`);
      expect(html).toContain("View as Markdown (.md)");
      expect(html).toContain('"@type":"TechArticle"');
      expect(html).toContain("Sai Srikanth Madugula");
      expect(html).toContain('id="theme-toggle"');

      // Legal footer rules: Terms first, then Privacy, plus exact agreement text.
      const termsIdx = html.indexOf('href="https://gitpmx.com/terms"');
      const privacyIdx = html.indexOf('href="https://gitpmx.com/privacy"');
      expect(termsIdx).toBeGreaterThan(-1);
      expect(privacyIdx).toBeGreaterThan(termsIdx);

      const parsedDoc = new DOMParser().parseFromString(html, "text/html");
      const legalText = parsedDoc
        .querySelector(".footer-legal")
        ?.textContent?.replace(/\s+/g, " ")
        .trim();
      expect(legalText).toBe(
        "By using GitPMX, you agree to our Terms of Service and acknowledge our Privacy Policy.",
      );

      expect(llmsTxt).toContain(mdUrl);
      expect(llmsFullTxt).toContain(canonical);
      expect(sitemapXml).toContain(`<loc>${canonical}</loc>`);
    }

    const css = readFileSync(resolve(DIST_DIR, "styles.css"), "utf8");
    expect(css).toContain("--bg: #0b0f17;");
    expect(css).toContain("--accent: #635bff;");
  });

  it("contains zero em/en dashes, forbidden internal strings, secrets, Windows paths, or warranty hype across content/, src/, public/, and dist/", () => {
    const scanRoots = [CONTENT_DIR, SRC_DIR, PUBLIC_DIR, DIST_DIR];
    const filesToScan = scanRoots.flatMap((dir) => walkFiles(dir)).filter(isTextFile);
    expect(filesToScan.length).toBeGreaterThan(10);

    for (const filePath of filesToScan) {
      const rel = relative(ROOT_DIR, filePath).replace(/\\/g, "/");
      const content = readFileSync(filePath, "utf8");

      for (const rule of FORBIDDEN_DASH_PATTERNS) {
        expect(rule.regex.test(content), `${rel} contains ${rule.name}`).toBe(false);
      }

      for (const rule of FORBIDDEN_INTERNAL_AND_SECRET_RULES) {
        expect(rule.regex.test(content), `${rel} contains ${rule.name}`).toBe(false);
      }

      // Perplexity is forbidden as an internal reference everywhere; only PerplexityBot is allowed in robots.txt.
      if (rel !== "dist/robots.txt") {
        expect(/\bperplexity\b/i.test(content), `${rel} contains forbidden Perplexity reference`).toBe(
          false,
        );
      }

      // Apply warranty/hype check to all content, HTML, Markdown, and llms outputs (excluding third-party OFL.txt license text).
      const isUserFacingDocOrSource =
        rel.startsWith("content/") ||
        rel === "src/template.ts" ||
        rel === "src/seo.ts" ||
        rel === "src/docs-config.ts" ||
        (rel.startsWith("dist/") && !rel.endsWith("OFL.txt"));

      if (isUserFacingDocOrSource) {
        for (const rule of WARRANTY_HYPE_RULES) {
          expect(rule.regex.test(content), `${rel} contains ${rule.name}`).toBe(false);
        }
      }
    }
  });

  it("rejects malformed Markdoc tags, invalid frontmatter, and broken Mermaid syntax", () => {
    expect(() =>
      compileMarkdocDocument("---\ntitle: \"Bad\"\n---\n\nBody"),
    ).toThrow(/frontmatter/i);

    expect(() =>
      compileMarkdocDocument(
        "---\ntitle: \"Bad Tag\"\ndescription: \"Desc test text.\"\naudience: \"PMs\"\nupdated: \"2026-12-18\"\n---\n\n{% unknown_tag /%}",
      ),
    ).toThrow(/Markdoc validation failed/i);

    const badMermaid = validateMermaidSyntax("flowchart LR\n  A[Unclosed --> B");
    expect(badMermaid.valid).toBe(false);
    expect(badMermaid.errors.length).toBeGreaterThan(0);

    const dashMermaid = validateMermaidSyntax("flowchart LR\n  A[One \u2014 Two] --> B[End]");
    expect(dashMermaid.valid).toBe(false);
  });
});
