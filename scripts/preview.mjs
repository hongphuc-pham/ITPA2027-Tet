// Serves the static export in out/ under the same base path as GitHub Pages.
// Usage: node scripts/preview.mjs [--open]   (PORT=4173 by default)
import { spawn } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out", import.meta.url));
const PORT = Number(process.env.PORT) || 4173;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const indexFile = path.join(OUT, "index.html");
if (!existsSync(indexFile)) {
  console.error("No build found in out/. Run `make build` (or `npm run build`) first.");
  process.exit(1);
}

// Read the base path from the build itself so it always matches how it was built.
const base = readFileSync(indexFile, "utf8").match(/(?:src|href)="([^":]*)\/_next\//)?.[1] ?? "";

function resolveFile(pathname) {
  if (!pathname.startsWith(`${base}/`)) return null;
  let file = path.join(OUT, pathname.slice(base.length));
  if (file !== OUT && !file.startsWith(OUT + path.sep)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  return existsSync(file) ? file : null;
}

const server = createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (base && (pathname === "/" || pathname === base)) {
    res.writeHead(302, { Location: `${base}/` }).end();
    return;
  }
  const file = resolveFile(pathname);
  const served = file ?? path.join(OUT, "404.html");
  res.writeHead(file ? 200 : 404, {
    "Content-Type": TYPES[path.extname(served)] ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });
  res.end(readFileSync(served));
});

server.on("error", (err) => {
  console.error(err.code === "EADDRINUSE" ? `Port ${PORT} is in use. Set PORT to another one.` : err.message);
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  const url = `http://localhost:${PORT}${base}/`;
  console.log(`Preview: ${url}  (Ctrl+C to stop)`);
  if (process.argv.includes("--open")) {
    const [cmd, args] =
      process.platform === "win32" ? ["explorer.exe", [url]]
      : process.platform === "darwin" ? ["open", [url]]
      : ["xdg-open", [url]];
    spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  }
});
