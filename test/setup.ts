import { rm } from 'fs/promises';
import { fileURLToPath } from 'url';
import { beforeEach } from 'vitest';

beforeEach(async () => {
  try {
    await rm(fileURLToPath(new URL('../test.sqlite', import.meta.url)));
  } catch {}
});
