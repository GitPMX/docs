import {
  ABOUT_URL,
  APP_ORIGIN,
  BRAND_NAME,
  CONTACT_EMAIL,
  CREATOR_NAME,
  CREATOR_URL,
  DOC_PAGES,
  DOC_SECTIONS,
  DOCS_ORIGIN,
  GITHUB_DOCS_URL,
  LINKEDIN_URL,
  MCP_ORIGIN,
  PRIVACY_URL,
  SITE_NAME,
  TERMS_URL,
  VERIFIER_URL,
  X_URL,
  canonicalDocUrl,
  markdownMirrorPath,
  markdownMirrorUrl,
  type DocPageSpec,
} from "./docs-config";
import { escapeHtml, type ParsedDoc } from "./markdoc";

const THEME_BOOT_SCRIPT =
  '(()=>{try{var t=localStorage.getItem("gitpmx-docs-theme");var d=t!=="light";document.documentElement.classList.toggle("dark",d);var m=document.querySelector(\'meta[name="theme-color"]\');if(m)m.setAttribute("content",d?"#0B0F17":"#F8FAFC");}catch(e){document.documentElement.classList.add("dark");}})();';

function renderBrandSvg(): string {
  return `<svg viewBox="0 0 32 32" fill="none" class="brand-mark" aria-hidden="true">
  <circle cx="8.5" cy="8" r="3.5" stroke="currentColor" stroke-width="2.9" />
  <circle cx="8.5" cy="24" r="3.5" stroke="currentColor" stroke-width="2.9" />
  <circle cx="24.5" cy="12" r="4" fill="var(--accent)" />
  <path d="M8.5 11.5v9M11.83 22.67c6.67-1.33 12.67-4.67 12.67-6.93" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" />
</svg>`;
}

function renderXIconSvg(): string {
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
</svg>`;
}

function renderLinkedInIconSvg(): string {
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
</svg>`;
}

function renderHeader(isDocPage = true): string {
  const docsCurrentAttr = isDocPage ? ' aria-current="page"' : "";
  const docsActiveClass = isDocPage ? " is-active" : "";
  return `<header class="site-header">
  <div class="header-inner">
    <div class="header-left">
      <button type="button" id="mobile-menu-btn" class="mobile-menu-btn" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="sidebar-nav">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <a href="/" class="brand-link" aria-label="${BRAND_NAME} Documentation Home">
        ${renderBrandSvg()}
        <span>GitPM<span class="brand-accent">X</span></span>
        <span class="brand-badge">DOCS</span>
      </a>
    </div>
    <div class="header-actions">
      <nav class="header-nav" aria-label="Primary navigation">
        <a href="${DOCS_ORIGIN}" class="header-link${docsActiveClass} header-hide-mobile"${docsCurrentAttr}>Docs</a>
        <a href="${VERIFIER_URL}" target="_blank" rel="noopener noreferrer" class="header-link header-hide-mobile">Verify</a>
        <a href="${MCP_ORIGIN}" target="_blank" rel="noopener noreferrer" class="header-link header-hide-mobile">MCP</a>
        <a href="${APP_ORIGIN}" target="_blank" rel="noopener noreferrer" class="header-link header-cta">Open App</a>
      </nav>
      <button type="button" id="theme-toggle" class="theme-toggle" aria-label="Toggle light or dark theme" title="Toggle theme">
        <svg class="theme-icon-moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
        <svg class="theme-icon-sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l1.41 1.41" />
        </svg>
      </button>
    </div>
  </div>
</header>`;
}

function renderSidebar(activeRoutePath: string | null): string {
  const sectionBlocks = DOC_SECTIONS.map((section) => {
    const items = DOC_PAGES.filter((page) => page.section === section);
    const links = items
      .map((page) => {
        const isActive = page.routePath === activeRoutePath;
        const activeClass = isActive ? " is-active" : "";
        const currentAttr = isActive ? ' aria-current="page"' : "";
        return `<li><a href="${escapeHtml(page.routePath)}" class="sidebar-link${activeClass}"${currentAttr}>${escapeHtml(page.navTitle)}</a></li>`;
      })
      .join("\n        ");

    return `<div class="sidebar-group">
      <h2 class="sidebar-heading">${escapeHtml(section)}</h2>
      <ul class="sidebar-list">
        ${links}
      </ul>
    </div>`;
  }).join("\n    ");

  return `<div id="sidebar-backdrop" class="sidebar-backdrop" aria-hidden="true"></div>
<aside id="sidebar-nav" class="sidebar" aria-label="Documentation navigation">
  <nav>
    ${sectionBlocks}
    <div class="sidebar-group">
      <h2 class="sidebar-heading">Machine Readable</h2>
      <ul class="sidebar-list">
        <li><a href="/llms.txt" class="sidebar-link">llms.txt Index</a></li>
        <li><a href="/llms-full.txt" class="sidebar-link">llms-full.txt Bundle</a></li>
        <li><a href="/sitemap.xml" class="sidebar-link">sitemap.xml</a></li>
      </ul>
    </div>
    <div class="sidebar-group">
      <h2 class="sidebar-heading">Platform</h2>
      <ul class="sidebar-list">
        <li><a href="${VERIFIER_URL}" target="_blank" rel="noopener noreferrer" class="sidebar-link">Verify Ledger</a></li>
        <li><a href="${MCP_ORIGIN}" target="_blank" rel="noopener noreferrer" class="sidebar-link">Remote MCP</a></li>
        <li><a href="${GITHUB_DOCS_URL}" target="_blank" rel="noopener noreferrer" class="sidebar-link">GitHub Docs</a></li>
        <li><a href="${APP_ORIGIN}" target="_blank" rel="noopener noreferrer" class="sidebar-link">Open App</a></li>
      </ul>
    </div>
  </nav>
</aside>`;
}

function renderFooter(): string {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-row">
      <div class="footer-brand-group">
        <a href="/" class="footer-brand" aria-label="${BRAND_NAME} Documentation Home">
          ${renderBrandSvg()}
          <span>GitPM<span class="brand-accent">X</span></span>
          <span class="beta-pill">BETA</span>
        </a>
        <span class="footer-meta">Created by <a href="${CREATOR_URL}" target="_blank" rel="noopener noreferrer" class="footer-creator-link">${escapeHtml(CREATOR_NAME)}</a> &middot; <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></span>
      </div>
      <nav aria-label="Footer navigation" class="footer-links">
        <a href="/">Docs</a>
        <a href="${APP_ORIGIN}" target="_blank" rel="noopener noreferrer">App</a>
        <a href="${ABOUT_URL}" target="_blank" rel="noopener noreferrer">About</a>
        <a href="${TERMS_URL}" target="_blank" rel="noopener noreferrer">Terms</a>
        <a href="${PRIVACY_URL}" target="_blank" rel="noopener noreferrer">Privacy</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${VERIFIER_URL}" target="_blank" rel="noopener noreferrer">Verify</a>
        <a href="${MCP_ORIGIN}" target="_blank" rel="noopener noreferrer">MCP</a>
        <a href="/llms-full.txt">llms-full.txt</a>
        <a href="/sitemap.xml">Sitemap</a>
        <a href="${X_URL}" target="_blank" rel="noopener noreferrer" class="footer-social-link" aria-label="GitPMX on X">${renderXIconSvg()}</a>
        <a href="${LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" class="footer-social-link" aria-label="GitPMX on LinkedIn">${renderLinkedInIconSvg()}</a>
      </nav>
    </div>
    <p class="footer-legal">
      <strong>Public Beta Notice:</strong> GitPMX is currently in Public Beta and is provided "AS IS" and "AS AVAILABLE" without express or implied warranties, uptime SLA, or liability. By using GitPMX, you agree to our <a href="${TERMS_URL}" target="_blank" rel="noopener noreferrer">Terms of Service</a> and acknowledge our <a href="${PRIVACY_URL}" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
    </p>
  </div>
</footer>`;
}

function renderClientScript(hasMermaid: boolean): string {
  const baseScript = `<script>
(() => {
  const storageKey = "gitpmx-docs-theme";
  const toggleBtn = document.getElementById("theme-toggle");
  const menuBtn = document.getElementById("mobile-menu-btn");
  const sidebar = document.getElementById("sidebar-nav");
  const backdrop = document.getElementById("sidebar-backdrop");

  const closeMenu = () => {
    if (!sidebar || !backdrop || !menuBtn) return;
    sidebar.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  if (menuBtn && sidebar && backdrop) {
    menuBtn.addEventListener("click", () => {
      const opening = !sidebar.classList.contains("is-open");
      sidebar.classList.toggle("is-open", opening);
      backdrop.classList.toggle("is-open", opening);
      menuBtn.setAttribute("aria-expanded", opening ? "true" : "false");
    });
    backdrop.addEventListener("click", closeMenu);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    sidebar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const nextDark = !document.documentElement.classList.contains("dark");
      document.documentElement.classList.toggle("dark", nextDark);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute("content", nextDark ? "#0B0F17" : "#F8FAFC");
      try {
        localStorage.setItem(storageKey, nextDark ? "dark" : "light");
      } catch (e) {}
      if (typeof window.__renderGitpmxMermaid === "function") {
        window.__renderGitpmxMermaid();
      }
    });
  }

  document.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const card = btn.closest(".code-card");
      const codeEl = card ? card.querySelector("pre code") : null;
      const text = codeEl ? codeEl.textContent || "" : "";
      if (!text || !navigator.clipboard) return;
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = prev || "Copy";
        }, 1500);
      } catch (e) {}
    });
  });
})();
</script>`;

  if (!hasMermaid) {
    return baseScript;
  }

  const mermaidScript = `<script type="module">
import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11.12.2/dist/mermaid.esm.min.mjs";

const DARK_THEME = {
  background: "#111827",
  primaryColor: "#1E293B",
  primaryBorderColor: "#818CF8",
  primaryTextColor: "#F8FAFC",
  secondaryColor: "#1E1B4B",
  secondaryBorderColor: "#A5B4FC",
  secondaryTextColor: "#F8FAFC",
  tertiaryColor: "#0F172A",
  tertiaryBorderColor: "#94A3B8",
  tertiaryTextColor: "#F8FAFC",
  mainBkg: "#1E293B",
  nodeBkg: "#1E293B",
  nodeBorder: "#818CF8",
  nodeTextColor: "#F8FAFC",
  textColor: "#F8FAFC",
  lineColor: "#CBD5E1",
  arrowheadColor: "#CBD5E1",
  edgeLabelBackground: "#0F172A",
  labelTextColor: "#F8FAFC",
  clusterBkg: "#0F172A",
  clusterBorder: "#64748B",
  titleColor: "#F8FAFC",
  noteBkgColor: "#1E1B4B",
  noteBorderColor: "#818CF8",
  noteTextColor: "#F8FAFC",
  actorBkg: "#1E293B",
  actorBorder: "#818CF8",
  actorTextColor: "#F8FAFC",
  signalColor: "#CBD5E1",
  signalTextColor: "#F8FAFC",
  labelBoxBkgColor: "#1E1B4B",
  labelBoxBorderColor: "#818CF8",
  fontSize: "13px",
};

const LIGHT_THEME = {
  background: "#FFFFFF",
  primaryColor: "#EEF2FF",
  primaryBorderColor: "#4F46E5",
  primaryTextColor: "#0F172A",
  secondaryColor: "#F1F5F9",
  secondaryBorderColor: "#475569",
  secondaryTextColor: "#0F172A",
  tertiaryColor: "#F8FAFC",
  tertiaryBorderColor: "#64748B",
  tertiaryTextColor: "#0F172A",
  mainBkg: "#EEF2FF",
  nodeBkg: "#EEF2FF",
  nodeBorder: "#4F46E5",
  nodeTextColor: "#0F172A",
  textColor: "#0F172A",
  lineColor: "#334155",
  arrowheadColor: "#334155",
  edgeLabelBackground: "#FFFFFF",
  labelTextColor: "#0F172A",
  clusterBkg: "#F8FAFC",
  clusterBorder: "#64748B",
  titleColor: "#0F172A",
  noteBkgColor: "#EEF2FF",
  noteBorderColor: "#4F46E5",
  noteTextColor: "#0F172A",
  actorBkg: "#EEF2FF",
  actorBorder: "#4F46E5",
  actorTextColor: "#0F172A",
  signalColor: "#334155",
  signalTextColor: "#0F172A",
  labelBoxBkgColor: "#EEF2FF",
  labelBoxBorderColor: "#4F46E5",
  fontSize: "13px",
};

let renderSeq = 0;

const renderDiagrams = async () => {
  const isDark = document.documentElement.classList.contains("dark");
  const vars = isDark ? DARK_THEME : LIGHT_THEME;
  const themeCSS = [
    ".node rect, .node circle, .node ellipse, .node polygon, .node path { stroke-width: 1.5px; }",
    ".cluster rect { rx: 8px; ry: 8px; stroke-width: 1.25px; }",
    ".flowchart-link, path.path { stroke: " + vars.lineColor + " !important; stroke-width: 1.6px !important; }",
    ".marker, marker path { fill: " + vars.lineColor + " !important; stroke: " + vars.lineColor + " !important; }",
    ".edgeLabel, .edgeLabel rect { background-color: " + vars.edgeLabelBackground + " !important; fill: " + vars.edgeLabelBackground + " !important; }",
    ".edgeLabel span, .edgeLabel p, .edgeLabel text { color: " + vars.primaryTextColor + " !important; fill: " + vars.primaryTextColor + " !important; }",
    ".nodeLabel, .nodeLabel p, .nodeLabel span, .label text { color: " + vars.primaryTextColor + " !important; fill: " + vars.primaryTextColor + " !important; }",
    ".cluster-label span, .cluster-label p, .cluster-label text { color: " + vars.primaryTextColor + " !important; fill: " + vars.primaryTextColor + " !important; font-weight: 600; font-size: 13px; }",
  ].join(" ");

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    darkMode: isDark,
    fontFamily: "Space Grotesk, sans-serif",
    themeVariables: vars,
    themeCSS,
    flowchart: { useMaxWidth: false, htmlLabels: true, nodeSpacing: 24, rankSpacing: 28, padding: 10 },
    sequence: { useMaxWidth: false },
    state: { useMaxWidth: false },
    class: { useMaxWidth: false },
    er: { useMaxWidth: false },
  });

  renderSeq += 1;
  const nodes = Array.from(document.querySelectorAll("pre.mermaid"));
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const src = node.getAttribute("data-mermaid-src") || node.textContent || "";
    if (!src.trim()) continue;
    try {
      const renderId = "gitpmx-mmd-" + renderSeq + "-" + i;
      const { svg } = await mermaid.render(renderId, src);
      node.innerHTML = svg;
    } catch (e) {
      node.textContent = src;
    }
  }
};

window.__renderGitpmxMermaid = renderDiagrams;
void renderDiagrams();
</script>`;

  return `${baseScript}\n${mermaidScript}`;
}

function renderPager(pageIndex: number): string {
  const prev = pageIndex > 0 ? DOC_PAGES[pageIndex - 1] : undefined;
  const next = pageIndex < DOC_PAGES.length - 1 ? DOC_PAGES[pageIndex + 1] : undefined;
  if (!prev && !next) return "";

  const prevHtml = prev
    ? `<a href="${escapeHtml(prev.routePath)}" class="pager-card">
        <span class="pager-label">Previous</span>
        <span class="pager-title">${escapeHtml(prev.navTitle)}</span>
      </a>`
    : "";

  const nextHtml = next
    ? `<a href="${escapeHtml(next.routePath)}" class="pager-card is-next">
        <span class="pager-label">Next</span>
        <span class="pager-title">${escapeHtml(next.navTitle)}</span>
      </a>`
    : "";

  return `<nav class="doc-pager" aria-label="Page navigation">
    ${prevHtml}
    ${nextHtml}
  </nav>`;
}

function renderToc(parsed: ParsedDoc): string {
  if (parsed.headings.length === 0) {
    return `<aside class="toc" aria-label="On this page"></aside>`;
  }
  const links = parsed.headings
    .map((h) => {
      const subCls = h.level === 3 ? " is-sub" : "";
      return `<li><a href="#${escapeHtml(h.id)}" class="toc-link${subCls}">${escapeHtml(h.text)}</a></li>`;
    })
    .join("\n      ");

  return `<aside class="toc" aria-label="On this page">
  <h2 class="toc-title">On This Page</h2>
  <ul class="toc-list">
      ${links}
  </ul>
</aside>`;
}

export function renderDocPageHtml(
  page: DocPageSpec,
  pageIndex: number,
  parsed: ParsedDoc,
): string {
  const canonical = canonicalDocUrl(page.routePath);
  const mdPath = markdownMirrorPath(page.mdOut);
  const mdUrl = markdownMirrorUrl(page.mdOut);
  const fullTitle = `${parsed.frontmatter.title} | ${SITE_NAME}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: parsed.frontmatter.title,
    description: parsed.frontmatter.description,
    dateModified: parsed.frontmatter.updated,
    audience: {
      "@type": "Audience",
      audienceType: parsed.frontmatter.audience,
    },
    author: {
      "@type": "Person",
      name: CREATOR_NAME,
      url: CREATOR_URL,
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: APP_ORIGIN,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
    url: canonical,
  };

  const jsonLdScript = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="preload" href="/styles.css" as="style" />
  <link rel="stylesheet" href="/styles.css" />
  <link rel="preload" href="/fonts/SpaceGrotesk-VariableFont_wght.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(parsed.frontmatter.description)}" />
  <meta name="theme-color" content="#0B0F17" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
  <link rel="alternate" type="text/markdown" href="${escapeHtml(mdUrl)}" />
  <meta property="og:title" content="${escapeHtml(fullTitle)}" />
  <meta property="og:description" content="${escapeHtml(parsed.frontmatter.description)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(parsed.frontmatter.description)}" />
  <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />
  <script>${THEME_BOOT_SCRIPT}</script>
  <script type="application/ld+json">${jsonLdScript}</script>
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to content</a>
  ${renderHeader(true)}
  <div class="docs-shell">
    ${renderSidebar(page.routePath)}
    <main class="doc-main">
      <div class="doc-header">
        <div class="doc-meta-top">
          <nav class="doc-breadcrumbs" aria-label="Breadcrumb">
            <a href="/">Docs</a>
            <span aria-hidden="true">/</span>
            <span class="doc-eyebrow">${escapeHtml(page.section)}</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">${escapeHtml(page.navTitle)}</span>
          </nav>
          <a href="${escapeHtml(mdPath)}" class="md-mirror-link">View as Markdown (.md)</a>
        </div>
        <h1 id="main-content" class="doc-title" tabindex="-1">${escapeHtml(parsed.frontmatter.title)}</h1>
        <p class="doc-description">${escapeHtml(parsed.frontmatter.description)}</p>
        <div class="doc-badges">
          <span class="doc-pill">Audience: ${escapeHtml(parsed.frontmatter.audience)}</span>
          <span class="doc-pill">Updated: ${escapeHtml(parsed.frontmatter.updated)}</span>
        </div>
      </div>
      ${parsed.html}
      ${renderPager(pageIndex)}
    </main>
    ${renderToc(parsed)}
  </div>
  ${renderFooter()}
  ${renderClientScript(parsed.hasMermaid)}
</body>
</html>
`;
}

export function renderNotFoundHtml(): string {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="preload" href="/styles.css" as="style" />
  <link rel="stylesheet" href="/styles.css" />
  <link rel="preload" href="/fonts/SpaceGrotesk-VariableFont_wght.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
  <title>Page Not Found | ${SITE_NAME}</title>
  <meta name="description" content="The requested GitPMX documentation page could not be found." />
  <meta name="robots" content="noindex" />
  <meta name="theme-color" content="#0B0F17" />
  <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />
  <script>${THEME_BOOT_SCRIPT}</script>
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to content</a>
  ${renderHeader(false)}
  <div class="docs-shell">
    ${renderSidebar(null)}
    <main class="doc-main">
      <div class="doc-header">
        <div class="doc-meta-top">
          <span class="doc-eyebrow">404</span>
        </div>
        <h1 id="main-content" class="doc-title" tabindex="-1">Page not found</h1>
        <p class="doc-description">The requested documentation route does not exist or has moved.</p>
      </div>
      <article class="doc-prose">
        <p><a href="/">Return to GitPMX Quickstart</a> or inspect the <a href="/llms.txt">llms.txt index</a>.</p>
      </article>
    </main>
    <aside class="toc" aria-label="On this page"></aside>
  </div>
  ${renderFooter()}
  ${renderClientScript(false)}
</body>
</html>
`;
}
