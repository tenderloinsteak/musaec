import { readFile, writeFile } from "node:fs/promises";
import { collectNews } from "../src/lib/newsWatch.mjs";

const outputPath = new URL("../src/data/neutralNews.json", import.meta.url);
const previous = JSON.parse(await readFile(outputPath, "utf8"));
const updated = await collectNews({ previous });
const signature = value => JSON.stringify({
  articles: value.articles.map(({ id, title, publishedAt, preview }) => [id, title, publishedAt, preview]),
  sources: value.sources.map(({ id, ok, itemCount }) => [id, ok, itemCount]),
});
const lastArchivedAt = Date.parse(previous.checkedAt ?? "") || 0;
const sourceStateChanged = JSON.stringify(previous.sources.map(({ id, ok }) => [id, ok])) !==
  JSON.stringify(updated.sources.map(({ id, ok }) => [id, ok]));
const shouldWrite = signature(previous) !== signature(updated) || sourceStateChanged || Date.now() - lastArchivedAt > 4 * 60 * 60 * 1000;

if (!shouldWrite) {
  console.log(`No article or source changes; ${updated.articles.length} headlines remain archived`);
  process.exit(0);
}

await writeFile(outputPath, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
console.log(`Archived ${updated.articles.length} headlines, ${updated.stories.length} multi-source story groups, ${updated.sources.filter(source => source.ok).length}/${updated.sources.length} feeds available`);
