import { build as viteBuild } from "vite";
import { build as bundle } from "esbuild";
import { copyFile, mkdir, readFile, readdir, rm } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const dist = join(project, "dist");
const client = join(dist, "client");
const hosting = await readFile(join(project, ".openai/hosting.json"), "utf8");
await rm(dist, { recursive: true, force: true });
await viteBuild({
  configFile: false,
  root: join(project, "sites"),
  resolve: { alias: { "@": join(project, "src") } },
  build: { outDir: client, emptyOutDir: false, assetsInlineLimit: 0 },
  logLevel: "warn",
});

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff": "font/woff",
  ".svg": "image/svg+xml",
};
const assets = {};
for (const file of await readdir(client, { recursive: true, withFileTypes: true })) {
  if (!file.isFile()) continue;
  const type = types[extname(file.name)];
  if (!type) throw new Error(`Unknown Sites asset type: ${file.name}`);
  const path = join(file.parentPath, file.name);
  assets[path.slice(client.length)] = { type, body: (await readFile(path)).toString("base64") };
}
const entry = resolve(dist, "server/index.js");
await mkdir(dirname(entry), { recursive: true });
await bundle({
  entryPoints: [join(project, "sites/worker.ts")], outfile: entry,
  absWorkingDir: project, bundle: true, minify: true, format: "esm", platform: "browser", target: "es2022",
  define: { BUILT_ASSETS: JSON.stringify(assets) },
});
await mkdir(join(dist, ".openai"), { recursive: true });
await copyFile(join(project, ".openai/hosting.json"), join(dist, ".openai/hosting.json"));
await rm(client, { recursive: true, force: true });
console.log("Sites Worker ready", JSON.parse(hosting).project_id);
