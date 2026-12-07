import { readFile, rename, writeFile } from 'node:fs/promises';
import { collectPlantNews } from '../server/plantNews';
import {
  hasUsableNews,
  NEWS_SOURCE_IDS,
  parsePlantNewsSnapshot,
  retainUnavailableNews,
} from '../src/data/plantNews';

async function updateSnapshot(path: string) {
  const latest = await collectPlantNews();
  if (latest.unavailable.length === NEWS_SOURCE_IDS.length) {
    throw new Error('All official news sources are unavailable. Keeping the published snapshot.');
  }

  const oldFile = await readFile(path, 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  const previous = oldFile ? parsePlantNewsSnapshot(JSON.parse(oldFile)) ?? null : null;
  const snapshot = parsePlantNewsSnapshot(retainUnavailableNews(latest, previous));
  if (!snapshot || !hasUsableNews(snapshot)) {
    throw new Error('No usable news snapshot. Keeping the published snapshot.');
  }

  await writeFile(`${path}.tmp`, `${JSON.stringify(snapshot)}\n`, 'utf8');
  await rename(`${path}.tmp`, path);
  if (latest.unavailable.length > 0) {
    // Shown on the workflow run, which otherwise stays green.
    console.log(`::warning::Plant news sources failed: ${latest.unavailable.join(', ')}`);
  }
  console.log(`${snapshot.checkedAt} · ${snapshot.items.length} articles · Unavailable: ${snapshot.unavailable.join(', ') || 'none'}`);
}

const path = process.argv[2];
if (!path) throw new Error('Provide a path for plant-news.json.');
void updateSnapshot(path).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
