import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DOC_PAGES } from "../src/docs-config";
import { compileMarkdocDocument } from "../src/markdoc";
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  type CompiledDocRecord,
} from "../src/seo";
import { renderDocPageHtml, renderNotFoundHtml } from "../src/template";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = resolve(__dirname, "..");
export const CONTENT_DIR = resolve(ROOT_DIR, "content");
export const PUBLIC_DIR = resolve(ROOT_DIR, "public");
export const SRC_DIR = resolve(ROOT_DIR, "src");
export const DIST_DIR = resolve(ROOT_DIR, "dist");

function writeUtf8(filePath: string, content: string): void {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

export function buildDocsSite(): {
  pageCount: number;
  distDir: string;
} {
  const startMs = performance.now();

  rmSync(DIST_DIR, { recursive: true, force: true });
  mkdirSync(DIST_DIR, { recursive: true });

  if (existsSync(PUBLIC_DIR)) {
    cpSync(PUBLIC_DIR, DIST_DIR, { recursive: true });
  }

  const cssPath = resolve(SRC_DIR, "styles.css");
  const cssContent = readFileSync(cssPath, "utf8");
  writeUtf8(resolve(DIST_DIR, "styles.css"), cssContent);

  const compiledRecords: CompiledDocRecord[] = DOC_PAGES.map((spec) => {
    const sourcePath = resolve(CONTENT_DIR, spec.sourceFile);
    const rawMarkdown = readFileSync(sourcePath, "utf8");
    const parsed = compileMarkdocDocument(rawMarkdown);
    return { spec, parsed, rawMarkdown };
  });

  compiledRecords.forEach((record, index) => {
    const html = renderDocPageHtml(record.spec, index, record.parsed);
    writeUtf8(resolve(DIST_DIR, record.spec.htmlOut), html);
    writeUtf8(resolve(DIST_DIR, record.spec.mdOut), record.rawMarkdown);
  });

  writeUtf8(resolve(DIST_DIR, "404.html"), renderNotFoundHtml());
  writeUtf8(resolve(DIST_DIR, "llms.txt"), buildLlmsTxt(compiledRecords));
  writeUtf8(resolve(DIST_DIR, "llms-full.txt"), buildLlmsFullTxt(compiledRecords));
  writeUtf8(resolve(DIST_DIR, "sitemap.xml"), buildSitemapXml(compiledRecords));
  writeUtf8(resolve(DIST_DIR, "robots.txt"), buildRobotsTxt());

  const elapsedMs = Math.round(performance.now() - startMs);
  console.log(
    `[gitpmx-docs] Built ${compiledRecords.length} pages + SEO/AEO assets into dist/ in ${elapsedMs}ms`,
  );

  return { pageCount: compiledRecords.length, distDir: DIST_DIR };
}

const isEntrypoint =
  typeof process !== "undefined" &&
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  buildDocsSite();
}
