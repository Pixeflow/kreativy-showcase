import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

const IMPORTS = /(?:from|import)\s*"\.\/([^"]+\.js)"/g;
const SCRIPTS = /<script type="module" src="([^"]+\/)([^"/]+\.js)"/g;

/**
 * Preloads the chunks a page's scripts import, so the browser fetches them
 * along with the scripts instead of after them.
 */
export function modulePreload(): AstroIntegration {
  return {
    name: "module-preload",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const root = fileURLToPath(dir);
        const files = await readdir(root, { recursive: true });
        const pages = files.filter((file) => file.endsWith(".html"));

        await Promise.all(
          pages.map(async (page) => {
            const path = join(root, page);
            const html = await readFile(path, "utf8");
            const chunks = new Set<string>();
            for (const [, base = "", name = ""] of html.matchAll(SCRIPTS)) {
              const code = await readFile(join(root, base, name), "utf8");
              for (const [, chunk] of code.matchAll(IMPORTS)) {
                chunks.add(`${base}${chunk}`);
              }
            }
            if (chunks.size === 0) return;
            const links = [...chunks]
              .map((href) => `<link rel="modulepreload" href="${href}">`)
              .join("");
            await writeFile(path, html.replace("</head>", () => `${links}</head>`));
          }),
        );
      },
    },
  };
}
