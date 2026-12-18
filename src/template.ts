import {
  APP_ORIGIN,
  BRAND_NAME,
  CONTACT_EMAIL,
  CREATOR_NAME,
  DOC_PAGES,
  DOC_SECTIONS,
  GITHUB_DOCS_URL,
  PRIVACY_URL,
  SITE_NAME,
  TERMS_URL,
  canonicalDocUrl,
  markdownMirrorPath,
  markdownMirrorUrl,
  type DocPageSpec,
} from "./docs-config";
import { escapeHtml, type ParsedDoc } from "./markdoc";

const THEME_BOOT_SCRIPT =
  '(()=>{try{var t=localStorage.getItem("gitpmx-docs-theme");var d=t!=="light";document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}})();';

function renderBrandSvg(): string {
  return `<svg viewBox="0 0 24 24" fill="none" class="brand-mark" aria-hidden="true">
  <circle cx="6.5" cy="6.5" r="2.3" stroke="currentColor" stroke-width="1.9" />
  <circle cx="6.5" cy="17.5" r="2.3" stroke="currentColor" stroke-width="1.9" />
  <circle cx="17.5" cy="9.5" r="2.4" fill="var(--accent)" stroke="var(--accent)" stroke-width="1.9" />
  <path d="M6.5 8.8v6.4M8.7 16.8c4.2-.8 7.9-2.8 8.4-4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
</svg>`;
}

function renderHeader(): string {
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
        <span class="brand-badge">Docs</span>
      </a>
    </div>
    <div class="header-actions">
      <a href="/llms.txt" class="header-link header-hide-mobile">llms.txt</a>
      <a href="${GITHUB_DOCS_URL}" target="_blank" rel="noopener noreferrer" class="header-link header-hide-mobile">GitHub</a>
      <a href="${APP_ORIGIN}" target="_blank" rel="noopener noreferrer" class="header-link header-cta">Open App</a>
      <button type="button" id="theme-toggle" class="theme-toggle" aria-label="Toggle light or dark theme" title="Toggle theme">
        <svg class="theme-icon-moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
        <svg class="theme-icon-sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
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
  </nav>
</aside>`;
}

function renderFooter(): string {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-row">
      <span>Created by ${escapeHtml(CREATOR_NAME)} &middot; <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></span>
      <nav aria-label="Legal and machine-readable links" class="footer-links">
        <a href="${TERMS_URL}" target="_blank" rel="noopener noreferrer">Terms</a>
        <a href="${PRIVACY_URL}" target="_blank" rel="noopener noreferrer">Privacy</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="/llms-full.txt">llms-full.txt</a>
        <a href="/sitemap.xml">Sitemap</a>
      </nav>
    </div>
    <p class="footer-legal">
      By using GitPMX, you agree to our <a href="${TERMS_URL}" target="_blank" rel="noopener noreferrer">Terms of Service</a> and acknowledge our <a href="${PRIVACY_URL}" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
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
      document.documentElement.style.colorScheme = nextDark ? "dark" : "light";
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

const renderDiagrams = async () => {
  const isDark = document.documentElement.classList.contains("dark");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: isDark ? "dark" : "neutral",
    fontFamily: "Space Grotesk, sans-serif",
  });

  const nodes = Array.from(document.querySelectorAll("pre.mermaid"));
  for (const node of nodes) {
    const src = node.getAttribute("data-mermaid-src") || node.textContent || "";
    if (!src.trim()) continue;
    node.removeAttribute("data-processed");
    node.textContent = src;
  }
  if (nodes.length > 0) {
    await mermaid.run({ nodes });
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
  const fullTitle =
    page.routePath === "/"
      ? `${parsed.frontmatter.title} | ${SITE_NAME}`
      : `${parsed.frontmatter.title} | ${SITE_NAME}`;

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
<html lang="en" class="dark" style="color-scheme: dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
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
  <link rel="preload" href="/fonts/SpaceGrotesk-VariableFont_wght.ttf" as="font" type="font/ttf" crossorigin="anonymous" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css" />
  <script>${THEME_BOOT_SCRIPT}</script>
  <script type="application/ld+json">${jsonLdScript}</script>
</head>
<body>
  ${renderHeader()}
  <div class="docs-shell">
    ${renderSidebar(page.routePath)}
    <main class="doc-main">
      <div class="doc-header">
        <div class="doc-meta-top">
          <span class="doc-eyebrow">${escapeHtml(page.section)}</span>
          <a href="${escapeHtml(mdPath)}" class="md-mirror-link">View as Markdown (.md)</a>
        </div>
        <h1 class="doc-title">${escapeHtml(parsed.frontmatter.title)}</h1>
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
<html lang="en" class="dark" style="color-scheme: dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Page Not Found | ${SITE_NAME}</title>
  <meta name="description" content="The requested GitPMX documentation page could not be found." />
  <meta name="theme-color" content="#0B0F17" />
  <link rel="preload" href="/fonts/SpaceGrotesk-VariableFont_wght.ttf" as="font" type="font/ttf" crossorigin="anonymous" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css" />
  <script>${THEME_BOOT_SCRIPT}</script>
</head>
<body>
  ${renderHeader()}
  <div class="docs-shell">
    ${renderSidebar(null)}
    <main class="doc-main">
      <div class="doc-header">
        <div class="doc-meta-top">
          <span class="doc-eyebrow">404</span>
        </div>
        <h1 class="doc-title">Page not found</h1>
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
