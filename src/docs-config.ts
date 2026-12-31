export const DOCS_ORIGIN = "https://docs.gitpmx.com";
export const APP_ORIGIN = "https://gitpmx.com";
export const SITE_NAME = "GitPMX Docs";
export const BRAND_NAME = "GitPMX";
export const CREATOR_NAME = "Sai Srikanth Madugula";
export const CREATOR_URL = "https://www.saimadugula.com";
export const CONTACT_EMAIL = "support@gitpmx.com";
export const GITHUB_DOCS_URL = "https://github.com/GitPMX/docs";
export const ABOUT_URL = "https://gitpmx.com/about";
export const TERMS_URL = "https://gitpmx.com/terms";
export const PRIVACY_URL = "https://gitpmx.com/privacy";
export const X_URL = "https://x.com/GitPMX";
export const LINKEDIN_URL = "https://www.linkedin.com/company/gitpmx";
export const MCP_ORIGIN = "https://mcp.gitpmx.com";
export const MCP_ENDPOINT_URL = "https://mcp.gitpmx.com/mcp";
export const VERIFIER_URL = "https://verify.gitpmx.com";

export type DocSection = "Overview" | "Concepts" | "Guides";

export interface DocPageSpec {
  id: string;
  sourceFile: string;
  routePath: string;
  htmlOut: string;
  mdOut: string;
  section: DocSection;
  navTitle: string;
}

export const DOC_PAGES: readonly DocPageSpec[] = [
  {
    id: "quickstart",
    sourceFile: "index.md",
    routePath: "/",
    htmlOut: "index.html",
    mdOut: "index.md",
    section: "Overview",
    navTitle: "Quickstart",
  },
  {
    id: "deterministic-ripple",
    sourceFile: "concepts/deterministic-ripple.md",
    routePath: "/concepts/deterministic-ripple",
    htmlOut: "concepts/deterministic-ripple.html",
    mdOut: "concepts/deterministic-ripple.md",
    section: "Concepts",
    navTitle: "Deterministic Ripple Engine",
  },
  {
    id: "signin-and-github-sync",
    sourceFile: "guides/signin-and-github-sync.md",
    routePath: "/guides/signin-and-github-sync",
    htmlOut: "guides/signin-and-github-sync.html",
    mdOut: "guides/signin-and-github-sync.md",
    section: "Guides",
    navTitle: "Sign-In & Progressive GitHub Sync",
  },
  {
    id: "decision-ledger",
    sourceFile: "guides/decision-ledger.md",
    routePath: "/guides/decision-ledger",
    htmlOut: "guides/decision-ledger.html",
    mdOut: "guides/decision-ledger.md",
    section: "Guides",
    navTitle: "Decision Ledger & Audit Trails",
  },
  {
    id: "offline-verification",
    sourceFile: "guides/offline-verification.md",
    routePath: "/guides/offline-verification",
    htmlOut: "guides/offline-verification.html",
    mdOut: "guides/offline-verification.md",
    section: "Guides",
    navTitle: "Offline Decision Ledger Verification",
  },
  {
    id: "chanakya-reviews",
    sourceFile: "guides/chanakya-reviews.md",
    routePath: "/guides/chanakya-reviews",
    htmlOut: "guides/chanakya-reviews.html",
    mdOut: "guides/chanakya-reviews.md",
    section: "Guides",
    navTitle: "Chanakya Reviews",
  },
  {
    id: "remote-mcp-server",
    sourceFile: "guides/remote-mcp-server.md",
    routePath: "/guides/remote-mcp-server",
    htmlOut: "guides/remote-mcp-server.html",
    mdOut: "guides/remote-mcp-server.md",
    section: "Guides",
    navTitle: "Remote MCP Server",
  },
  {
    id: "security-and-trust",
    sourceFile: "guides/security-and-trust.md",
    routePath: "/guides/security-and-trust",
    htmlOut: "guides/security-and-trust.html",
    mdOut: "guides/security-and-trust.md",
    section: "Guides",
    navTitle: "Security & Trust",
  },
] as const;

export const DOC_SECTIONS: readonly DocSection[] = ["Overview", "Concepts", "Guides"];

export function canonicalDocUrl(routePath: string): string {
  const normalized = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return normalized === "/" ? `${DOCS_ORIGIN}/` : `${DOCS_ORIGIN}${normalized}`;
}

export function markdownMirrorPath(mdOut: string): string {
  const clean = mdOut.replace(/^\/+/, "");
  return `/${clean}`;
}

export function markdownMirrorUrl(mdOut: string): string {
  return `${DOCS_ORIGIN}${markdownMirrorPath(mdOut)}`;
}
