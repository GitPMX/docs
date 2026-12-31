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

const EXPECTED_PUBLIC_BETA_NOTICE =
  'Public Beta Notice: GitPMX is currently in Public Beta and is provided "AS IS" and "AS AVAILABLE" without express or implied warranties, uptime SLA, or liability. By using GitPMX, you agree to our Terms of Service and acknowledge our Privacy Policy.';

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
  { name: "Internal Slice reference", regex: /\bslices?\s*\d+\b/i },
  { name: "Internal IIT Kharagpur reference", regex: /\biit\s*kharagpur\b/i },
  { name: "Internal EPGC reference", regex: /\bepgc\b/i },
  { name: "Internal Woxsen reference", regex: /\bwoxsen\b/i },
  { name: "Internal machine nickname Dudu", regex: /\bdudu\b/i },
  { name: "Internal machine nickname Bubu", regex: /\bbubu\b/i },
  { name: "Internal Antigravity reference", regex: /\bantigravity\b/i },
  { name: "Internal updates domain", regex: /\bupdates\.gitpmx\.com\b/i },
  { name: "Internal Bitwarden reference", regex: /\bbitwarden\b/i },
  { name: "Internal Bigin reference", regex: /\bbigin\b/i },
  { name: "Internal skill prefix", regex: /\bSKILL\.md\b|\bmodern-web-guidance\b/i },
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

function stripLegalWarrantyDisclaimer(text: string): string {
  return text.replace(/without express or implied warranties, uptime SLA, or liability/gi, "");
}

describe("docs.gitpmx.com build, Markdoc, Mermaid, AEO/SEO, and hygiene gates", () => {
  beforeAll(() => {
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
    buildDocsSite();
  });

  it("covers every Markdown file in content/ and validates all 8 Markdoc pages with zero errors", () => {
    const diskContentFiles = walkFiles(CONTENT_DIR)
      .map((file) => relative(CONTENT_DIR, file).replace(/\\/g, "/"))
      .sort();
    const configuredFiles = DOC_PAGES.map((p) => p.sourceFile).sort();
    expect(diskContentFiles).toEqual(configuredFiles);
    expect(DOC_PAGES).toHaveLength(8);

    const expectedRoutes = [
      "/",
      "/concepts/deterministic-ripple",
      "/guides/signin-and-github-sync",
      "/guides/decision-ledger",
      "/guides/offline-verification",
      "/guides/chanakya-reviews",
      "/guides/remote-mcp-server",
      "/guides/security-and-trust",
    ];
    expect(DOC_PAGES.map((p) => p.routePath)).toEqual(expectedRoutes);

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
        expect(structural.valid, `${page.sourceFile}: ${structural.errors.join("; ")}`).toBe(true);

        const parsed = await mermaid.parse(block);
        expect(parsed).toBeTruthy();
      }
    }

    expect(totalDiagrams).toBeGreaterThanOrEqual(4);
  });

  it("emits all 8 HTML pages, raw .md mirrors, AEO metadata, symmetric 2-row footer, favicon, and headers", () => {
    const requiredArtifacts = [
      "index.html",
      "404.html",
      "styles.css",
      "favicon.svg",
      "_headers",
      "fonts/SpaceGrotesk-VariableFont_wght.woff2",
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

    // Stale temporary favicon and contract reference directory must not exist in the repository or dist/.
    expect(existsSync(resolve(ROOT_DIR, "_ref"))).toBe(false);
    expect(existsSync(resolve(PUBLIC_DIR, "favicon-from-app.svg"))).toBe(false);
    expect(existsSync(resolve(DIST_DIR, "favicon-from-app.svg"))).toBe(false);

    // Unified light/dark unboxed SVG favicon invariants.
    const faviconSvg = readFileSync(resolve(DIST_DIR, "favicon.svg"), "utf8");
    expect(faviconSvg).toContain('viewBox="0 0 32 32"');
    expect(faviconSvg).toContain("prefers-color-scheme: dark");
    expect(faviconSvg).toContain("#F8FAFC");
    expect(faviconSvg).toContain("#635BFF");
    expect(faviconSvg).not.toMatch(/<rect\b/i);

    // Security and cache headers invariants.
    const headersTxt = readFileSync(resolve(DIST_DIR, "_headers"), "utf8");
    expect(headersTxt).toContain("X-Content-Type-Options: nosniff");
    expect(headersTxt).toContain("Referrer-Policy: strict-origin-when-cross-origin");
    expect(headersTxt).toContain("X-Frame-Options: DENY");
    expect(headersTxt).toContain("Permissions-Policy: camera=(), microphone=(), geolocation=()");
    expect(headersTxt).toMatch(/\/fonts\/\*[\s\S]*Cache-Control:\s*public,\s*max-age=31536000,\s*immutable/);
    expect(headersTxt).toMatch(/\/assets\/\*[\s\S]*Cache-Control:\s*public,\s*max-age=31536000,\s*immutable/);
    expect(headersTxt).toMatch(/\/\*\.html[\s\S]*Cache-Control:\s*public,\s*max-age=300,\s*must-revalidate/);
    expect(headersTxt).toMatch(/\/llms\.txt[\s\S]*Cache-Control:\s*public,\s*max-age=300,\s*must-revalidate/);
    expect(headersTxt).toMatch(/\/llms-full\.txt[\s\S]*Cache-Control:\s*public,\s*max-age=300,\s*must-revalidate/);
    expect(headersTxt).toMatch(/\/sitemap\.xml[\s\S]*Cache-Control:\s*public,\s*max-age=300,\s*must-revalidate/);
    expect(headersTxt).toMatch(/\/robots\.txt[\s\S]*Cache-Control:\s*public,\s*max-age=300,\s*must-revalidate/);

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

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const [index, page] of DOC_PAGES.entries()) {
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

      expect(html).toContain('<html lang="en" class="dark">');
      expect(html).not.toContain('style="color-scheme');
      const preloadStyleIdx = html.indexOf('<link rel="preload" href="/styles.css" as="style" />');
      const blockingStyleIdx = html.indexOf('<link rel="stylesheet" href="/styles.css" />');
      expect(preloadStyleIdx).toBeGreaterThan(-1);
      expect(blockingStyleIdx).toBeGreaterThan(preloadStyleIdx);
      expect(html.slice(preloadStyleIdx, blockingStyleIdx).trim()).toBe(
        '<link rel="preload" href="/styles.css" as="style" />',
      );
      expect(html).toContain(
        '<link rel="preload" href="/fonts/SpaceGrotesk-VariableFont_wght.woff2" as="font" type="font/woff2" crossorigin="anonymous" />',
      );
      expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/i);
      expect(html).toContain('<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />');
      expect(html).toContain(`<link rel="canonical" href="${canonical}" />`);
      expect(html).toContain(`<link rel="alternate" type="text/markdown" href="${mdUrl}" />`);
      expect(html).toContain('<meta property="og:title"');
      expect(html).toContain('<meta property="og:description"');
      expect(html).toContain(`<meta property="og:url" content="${canonical}" />`);
      expect(html).toContain("View as Markdown (.md)");
      expect(html).toContain('"@type":"TechArticle"');
      expect(html).toContain('id="theme-toggle"');

      const parsedDoc = new DOMParser().parseFromString(html, "text/html");
      expect(parsedDoc.querySelectorAll("[style]")).toHaveLength(0);
      expect(parsedDoc.querySelectorAll("style")).toHaveLength(0);

      // Unique title and description per page.
      const titleText = parsedDoc.title.trim();
      expect(titleText.length).toBeGreaterThan(5);
      expect(seenTitles.has(titleText), `Duplicate title: ${titleText}`).toBe(false);
      seenTitles.add(titleText);

      const descContent = parsedDoc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? "";
      expect(descContent.length).toBeGreaterThan(15);
      expect(seenDescriptions.has(descContent), `Duplicate description on ${page.routePath}`).toBe(false);
      seenDescriptions.add(descContent);

      // Sidebar includes every page link.
      for (const navPage of DOC_PAGES) {
        expect(
          parsedDoc.querySelector(`#sidebar-nav a[href="${navPage.routePath}"]`),
          `Missing sidebar link ${navPage.routePath} on ${page.routePath}`,
        ).not.toBeNull();
      }

      // Previous/Next pager links match DOC_PAGES sequence.
      if (index > 0) {
        const prevRoute = DOC_PAGES[index - 1]!.routePath;
        expect(parsedDoc.querySelector(`.doc-pager a[href="${prevRoute}"]`)).not.toBeNull();
      }
      if (index < DOC_PAGES.length - 1) {
        const nextRoute = DOC_PAGES[index + 1]!.routePath;
        expect(parsedDoc.querySelector(`.doc-pager a[href="${nextRoute}"]`)).not.toBeNull();
      }

      // Header includes DOCS pill badge and cross-links to Docs, Verify, MCP, and Open App.
      const brandBadge = parsedDoc.querySelector(".site-header .brand-badge");
      expect(brandBadge?.textContent?.trim()).toBe("DOCS");
      const headerActions = parsedDoc.querySelector(".header-actions");
      const headerDocsLink = headerActions?.querySelector('a[href="https://docs.gitpmx.com"]');
      const headerVerifyLink = headerActions?.querySelector('a[href="https://verify.gitpmx.com"]');
      const headerMcpLink = headerActions?.querySelector('a[href="https://mcp.gitpmx.com"]');
      const headerAppLink = headerActions?.querySelector('a[href="https://gitpmx.com"]');
      expect(headerDocsLink?.textContent?.trim()).toBe("Docs");
      expect(headerDocsLink?.getAttribute("aria-current")).toBe("page");
      expect(headerVerifyLink?.textContent?.trim()).toBe("Verify");
      expect(headerMcpLink?.textContent?.trim()).toBe("MCP");
      expect(headerAppLink?.textContent?.trim()).toBe("Open App");

      const jsonLdText = parsedDoc.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}";
      const jsonLd = JSON.parse(jsonLdText) as { author?: { name?: string; url?: string } };
      expect(jsonLd.author?.name).toBe("Sai Srikanth Madugula");
      expect(jsonLd.author?.url).toBe("https://www.saimadugula.com");

      // Symmetric 2-row footer checks.
      const footers = parsedDoc.querySelectorAll("footer");
      expect(footers).toHaveLength(1);
      const footerHtml = footers[0]!.outerHTML;
      expect(footerHtml).toContain("BETA");
      expect(footerHtml).toContain("Sai Srikanth Madugula");
      const footerCreatorLink = footers[0]!.querySelector(
        'a.footer-creator-link[href="https://www.saimadugula.com"]',
      );
      expect(footerCreatorLink, `Missing footer creator link on ${page.routePath}`).not.toBeNull();
      expect(footerCreatorLink?.textContent?.trim()).toBe("Sai Srikanth Madugula");
      expect(footerCreatorLink?.getAttribute("target")).toBe("_blank");
      expect(footerCreatorLink?.getAttribute("rel")).toBe("noopener noreferrer");
      expect(footerHtml).toContain('href="mailto:support@gitpmx.com"');
      expect(footerHtml).toContain('href="/"');
      expect(footerHtml).toContain('href="https://gitpmx.com"');
      expect(footerHtml).toContain('href="https://gitpmx.com/about"');
      expect(footerHtml).toContain('href="/llms.txt"');
      expect(footerHtml).toContain('href="https://verify.gitpmx.com"');
      expect(footerHtml).toContain('href="https://mcp.gitpmx.com"');
      expect(footerHtml).toContain('href="/llms-full.txt"');
      expect(footerHtml).toContain('href="/sitemap.xml"');
      expect(footerHtml).toContain('href="https://x.com/GitPMX"');
      expect(footerHtml).toContain('aria-label="GitPMX on X"');
      expect(footerHtml).toContain('href="https://www.linkedin.com/company/gitpmx"');
      expect(footerHtml).toContain('aria-label="GitPMX on LinkedIn"');

      // Terms must appear before Privacy in both Row 1 links and Row 2 legal notice.
      const footerNavHtml = parsedDoc.querySelector(".footer-links")?.innerHTML ?? "";
      const navTermsIdx = footerNavHtml.indexOf('href="https://gitpmx.com/terms"');
      const navPrivacyIdx = footerNavHtml.indexOf('href="https://gitpmx.com/privacy"');
      const navLlmsIdx = footerNavHtml.indexOf('href="/llms.txt"');
      const navVerifyIdx = footerNavHtml.indexOf('href="https://verify.gitpmx.com"');
      expect(navTermsIdx).toBeGreaterThan(-1);
      expect(navPrivacyIdx).toBeGreaterThan(navTermsIdx);
      expect(navLlmsIdx).toBeGreaterThan(-1);
      expect(navVerifyIdx).toBeGreaterThan(navLlmsIdx);

      const legalHtml = parsedDoc.querySelector(".footer-legal")?.innerHTML ?? "";
      const legalTermsIdx = legalHtml.indexOf('href="https://gitpmx.com/terms"');
      const legalPrivacyIdx = legalHtml.indexOf('href="https://gitpmx.com/privacy"');
      expect(legalTermsIdx).toBeGreaterThan(-1);
      expect(legalPrivacyIdx).toBeGreaterThan(legalTermsIdx);

      const legalText = parsedDoc
        .querySelector(".footer-legal")
        ?.textContent?.replace(/\s+/g, " ")
        .trim();
      expect(legalText).toBe(EXPECTED_PUBLIC_BETA_NOTICE);

      expect(llmsTxt).toContain(mdUrl);
      expect(llmsFullTxt).toContain(canonical);
      expect(sitemapXml).toContain(`<loc>${canonical}</loc>`);
    }

    expect(llmsTxt).toContain("> Creator: [Sai Srikanth Madugula](https://www.saimadugula.com)");
    expect(llmsTxt).toContain("https://docs.gitpmx.com/guides/remote-mcp-server.md");
    expect(llmsTxt).toContain("https://mcp.gitpmx.com/mcp");
    expect(llmsFullTxt).toContain("> Creator: [Sai Srikanth Madugula](https://www.saimadugula.com)");
    expect(llmsFullTxt).toContain("https://mcp.gitpmx.com");
    expect(llmsFullTxt).toContain("https://mcp.gitpmx.com/mcp");
    expect(llmsFullTxt).toContain("512 KB");
    for (const toolName of [
      "verify_decision_ledger",
      "analyze_spec_ripple",
      "validate_mermaid_diagram",
      "search_gitpmx_docs",
    ]) {
      expect(llmsFullTxt, `llms-full.txt missing tool ${toolName}`).toContain(toolName);
    }

    // Check 404.html parity for preloads, zero inline styles, badge, header, favicon, and footer.
    const notFoundHtml = readFileSync(resolve(DIST_DIR, "404.html"), "utf8");
    const notFoundDoc = new DOMParser().parseFromString(notFoundHtml, "text/html");
    expect(notFoundHtml).toContain('<html lang="en" class="dark">');
    expect(notFoundDoc.querySelectorAll("[style]")).toHaveLength(0);
    expect(notFoundDoc.querySelectorAll("style")).toHaveLength(0);
    const nfPreloadIdx = notFoundHtml.indexOf('<link rel="preload" href="/styles.css" as="style" />');
    const nfStyleIdx = notFoundHtml.indexOf('<link rel="stylesheet" href="/styles.css" />');
    expect(nfPreloadIdx).toBeGreaterThan(-1);
    expect(nfStyleIdx).toBeGreaterThan(nfPreloadIdx);
    expect(notFoundHtml).toContain(
      '<link rel="preload" href="/fonts/SpaceGrotesk-VariableFont_wght.woff2" as="font" type="font/woff2" crossorigin="anonymous" />',
    );
    expect(notFoundHtml).toContain('<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />');
    expect(notFoundDoc.querySelector(".site-header .brand-badge")?.textContent?.trim()).toBe("DOCS");
    expect(notFoundDoc.querySelector('.header-actions a[href="https://docs.gitpmx.com"]')).not.toBeNull();
    expect(notFoundDoc.querySelector('.header-actions a[href="https://verify.gitpmx.com"]')).not.toBeNull();
    expect(notFoundDoc.querySelector('.header-actions a[href="https://mcp.gitpmx.com"]')).not.toBeNull();
    expect(notFoundDoc.querySelector('.header-actions a[href="https://gitpmx.com"]')).not.toBeNull();
    expect(notFoundDoc.querySelector('footer a[href="https://mcp.gitpmx.com"]')).not.toBeNull();
    expect(notFoundHtml).toContain('href="https://verify.gitpmx.com"');
    expect(notFoundHtml).toContain(
      'href="https://www.saimadugula.com" target="_blank" rel="noopener noreferrer" class="footer-creator-link">Sai Srikanth Madugula</a>',
    );
    expect(notFoundHtml).toContain("Public Beta Notice:");
    expect(notFoundHtml).toContain('aria-label="GitPMX on X"');
    expect(notFoundHtml).toContain('aria-label="GitPMX on LinkedIn"');

    // Built remote-mcp-server page includes clickable mcp.gitpmx.com link, endpoint code block, client configs, and all 4 tools.
    const mcpGuideHtml = readFileSync(resolve(DIST_DIR, "guides/remote-mcp-server.html"), "utf8");
    const mcpGuideDoc = new DOMParser().parseFromString(mcpGuideHtml, "text/html");
    const mcpOverviewLink = mcpGuideDoc.querySelector('main .doc-prose a[href="https://mcp.gitpmx.com"]');
    expect(mcpOverviewLink).not.toBeNull();
    expect(mcpOverviewLink?.getAttribute("target")).toBe("_blank");
    expect(mcpOverviewLink?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(mcpGuideHtml).toContain("https://mcp.gitpmx.com/mcp");
    expect(mcpGuideHtml).toContain("JSON-RPC 2.0");
    expect(mcpGuideHtml).toContain("512 KB");
    expect(mcpGuideHtml).toContain("claude mcp add --transport http gitpmx https://mcp.gitpmx.com/mcp");
    expect(mcpGuideHtml).toContain("mcp.json");
    const mcpCodeBlocks = Array.from(mcpGuideDoc.querySelectorAll(".code-card pre code")).map(
      (el) => el.textContent?.trim() ?? "",
    );
    expect(mcpCodeBlocks.some((block) => block === "https://mcp.gitpmx.com/mcp")).toBe(true);
    for (const toolName of [
      "verify_decision_ledger",
      "analyze_spec_ripple",
      "validate_mermaid_diagram",
      "search_gitpmx_docs",
    ]) {
      expect(mcpGuideHtml, `remote-mcp-server.html missing tool ${toolName}`).toContain(toolName);
    }

    // Built security-and-trust page hyperlinks creator name to personal site.
    const securityHtml = readFileSync(resolve(DIST_DIR, "guides/security-and-trust.html"), "utf8");
    const securityDoc = new DOMParser().parseFromString(securityHtml, "text/html");
    const securityCreatorLink = securityDoc.querySelector(
      'main .doc-prose a[href="https://www.saimadugula.com"]',
    );
    expect(securityCreatorLink).not.toBeNull();
    expect(securityCreatorLink?.textContent?.trim()).toBe("Sai Srikanth Madugula");
    expect(securityCreatorLink?.getAttribute("target")).toBe("_blank");
    expect(securityCreatorLink?.getAttribute("rel")).toBe("noopener noreferrer");

    const securityMd = readFileSync(resolve(DIST_DIR, "guides/security-and-trust.md"), "utf8");
    expect(securityMd).toContain("[Sai Srikanth Madugula](https://www.saimadugula.com)");

    // Self-hosted WOFF2 + TTF fallback, typography contract, mobile padding, color-scheme,
    // WCAG badge contrast tokens, solid header, anti-sliver skip-link, thin sidebar scrollbar, and responsive Mermaid SVGs.
    const css = readFileSync(resolve(DIST_DIR, "styles.css"), "utf8");
    expect(css).toContain('url("/fonts/SpaceGrotesk-VariableFont_wght.woff2") format("woff2")');
    expect(css).toContain('url("/fonts/SpaceGrotesk-VariableFont_wght.ttf") format("truetype")');
    expect(css).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/i);
    expect(css).toContain("color-scheme: dark;");
    expect(css).toContain("color-scheme: light;");
    expect(css).toMatch(/body\s*\{[^}]*font-size:\s*1rem;[^}]*line-height:\s*1\.6;/s);
    expect(css).toMatch(/\.doc-title\s*\{[^}]*font-size:\s*clamp\(1\.75rem,\s*1\.3rem\s*\+\s*2vw,\s*2\.5rem\);/s);
    expect(css).toMatch(/\.doc-prose h2\s*\{[^}]*font-size:\s*clamp\(1\.25rem,\s*1\.1rem\s*\+\s*0\.75vw,\s*1\.5rem\);/s);
    const inlineCodeMatch = css.match(/\.doc-prose code\s*\{([^}]*)\}/);
    expect(inlineCodeMatch).not.toBeNull();
    expect(inlineCodeMatch![1]).toContain("font-size: 0.875rem;");
    expect(inlineCodeMatch![1]).toContain("overflow-wrap: anywhere;");
    expect(inlineCodeMatch![1]).toContain("word-break: break-word;");
    const mobileQueryIdx = css.indexOf("@media (max-width: 639px)");
    expect(mobileQueryIdx).toBeGreaterThan(-1);
    const mobileBlock = css.slice(mobileQueryIdx);
    expect(mobileBlock).toContain("padding: 0 12px;");
    expect(mobileBlock).toContain("padding: 1.25rem 12px");
    expect(mobileBlock).toContain("padding: 16px;");
    expect(css).toContain("--bg: #0b0f17;");
    expect(css).toContain("--header-bg: #0b0f17;");
    expect(css).toContain("--header-bg: #ffffff;");
    expect(css).toContain("--accent: #635bff;");
    expect(css).toContain("--badge-bg: #eef2ff;");
    expect(css).toContain("--badge-text: #4338ca;");
    expect(css).toContain("--badge-border: #c7d2fe;");

    const skipLinkMatch = css.match(/\.skip-link\s*\{([^}]*)\}/);
    expect(skipLinkMatch).not.toBeNull();
    const skipLinkRule = skipLinkMatch![1]!;
    expect(skipLinkRule).toContain("position: fixed;");
    expect(skipLinkRule).toContain("width: 1px;");
    expect(skipLinkRule).toContain("height: 1px;");
    expect(skipLinkRule).toContain("padding: 0;");
    expect(skipLinkRule).toContain("margin: -1px;");
    expect(skipLinkRule).toContain("overflow: hidden;");
    expect(skipLinkRule).toContain("clip-path: inset(50%);");
    expect(skipLinkRule).toContain("white-space: nowrap;");
    expect(skipLinkRule).toContain("border: 0;");
    expect(css).toContain(".skip-link:focus-visible");
    expect(css).not.toContain("top: -120px;");

    const headerMatch = css.match(/\.site-header\s*\{([^}]*)\}/);
    expect(headerMatch).not.toBeNull();
    const headerRule = headerMatch![1]!;
    expect(headerRule).toContain("border-bottom: 1px solid var(--border);");
    expect(headerRule).toContain("background: var(--header-bg);");
    expect(headerRule).toContain("background-image: none;");
    expect(headerRule).toContain("backdrop-filter: none;");
    const backdropFilterValues = Array.from(css.matchAll(/backdrop-filter\s*:\s*([^;]+)/gi), (m) =>
      m[1]!.trim().toLowerCase(),
    );
    expect(backdropFilterValues).toEqual(["none"]);

    expect(css).toContain("scrollbar-width: thin;");
    expect(css).toContain("overflow-x: auto;");
    expect(css).not.toContain("min-width: 640px;");
    expect(css).toContain("max-width: 100%;");
    expect(css).toContain("height: auto;");

    // Offline verification guide matches the 15 flat gitpmx.decision.v1 payload fields.
    const offlineGuide = readFileSync(resolve(CONTENT_DIR, "guides/offline-verification.md"), "utf8");
    expect(offlineGuide).toContain('SHA-256("GENESIS:" + workspace_id)');
    expect(offlineGuide).toContain("gitpmx.decision.v1");
    expect(offlineGuide).not.toMatch(/\bentry\.payload\b/);
    for (const field of [
      "schema_version",
      "workspace_id",
      "seq_num",
      "spec_id",
      "spec_key",
      "spec_version",
      "spec_content_sha256",
      "decision_type",
      "actor_id",
      "actor_role",
      "summary",
      "ripple_impact",
      "agent_diff_ref",
      "eval_result",
      "recorded_at",
    ]) {
      expect(offlineGuide, `offline-verification.md missing payload field ${field}`).toContain(field);
    }

    // Mermaid theme config emitted on diagram pages.
    const decisionLedgerHtml = readFileSync(resolve(DIST_DIR, "guides/decision-ledger.html"), "utf8");
    expect(decisionLedgerHtml).toContain("DARK_THEME");
    expect(decisionLedgerHtml).toContain("LIGHT_THEME");
    expect(decisionLedgerHtml).toContain("useMaxWidth: false");
    expect(decisionLedgerHtml).toContain("mermaid.render");
  });

  it("contains zero em/en dashes, forbidden internal strings, secrets, Windows paths, or warranty hype across repo source, markdown, and dist/", () => {
    const scanRoots = [
      CONTENT_DIR,
      SRC_DIR,
      PUBLIC_DIR,
      DIST_DIR,
      resolve(ROOT_DIR, "scripts"),
      resolve(ROOT_DIR, "docs"),
    ];
    const extraFiles = [resolve(ROOT_DIR, "README.md"), resolve(ROOT_DIR, "llms.txt")].filter(
      (filePath) => existsSync(filePath),
    );
    const filesToScan = [...scanRoots.flatMap((dir) => walkFiles(dir)), ...extraFiles].filter(
      isTextFile,
    );
    expect(filesToScan.length).toBeGreaterThan(20);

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
        rel.startsWith("docs/") ||
        rel === "README.md" ||
        rel === "llms.txt" ||
        rel === "src/template.ts" ||
        rel === "src/seo.ts" ||
        rel === "src/docs-config.ts" ||
        (rel.startsWith("dist/") && !rel.endsWith("OFL.txt"));

      if (isUserFacingDocOrSource) {
        const sanitized = stripLegalWarrantyDisclaimer(content);
        for (const rule of WARRANTY_HYPE_RULES) {
          expect(rule.regex.test(sanitized), `${rel} contains ${rule.name}`).toBe(false);
        }
      }
    }
  });

  it("rejects malformed Markdoc tags, invalid frontmatter, and broken Mermaid syntax", () => {
    expect(() =>
      compileMarkdocDocument('---\ntitle: "Bad"\n---\n\nBody'),
    ).toThrow(/frontmatter/i);

    expect(() =>
      compileMarkdocDocument(
        '---\ntitle: "Bad Tag"\ndescription: "Desc test text."\naudience: "PMs"\nupdated: "2026-12-18"\n---\n\n{% unknown_tag /%}',
      ),
    ).toThrow(/Markdoc validation failed/i);

    const badMermaid = validateMermaidSyntax("flowchart LR\n  A[Unclosed --> B");
    expect(badMermaid.valid).toBe(false);
    expect(badMermaid.errors.length).toBeGreaterThan(0);

    const dashMermaid = validateMermaidSyntax("flowchart LR\n  A[One \u2014 Two] --> B[End]");
    expect(dashMermaid.valid).toBe(false);
  });
});
