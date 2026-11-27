import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { cache } from 'react';

const imageRoot = resolve(process.cwd(), 'public', 'images');

export const versionEventImage = cache(async (src: string) => {
  if (!src.startsWith('/images/')) return src;

  const url = new URL(src, 'https://local.invalid');
  const file = resolve(imageRoot, decodeURIComponent(url.pathname.slice('/images/'.length)));
  if (!file.startsWith(imageRoot + sep)) return src;

  const bytes = await readFile(file).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!bytes) return src;

  url.searchParams.set('v', createHash('sha256').update(bytes).digest('hex').slice(0, 16));
  return url.pathname + url.search;
});
