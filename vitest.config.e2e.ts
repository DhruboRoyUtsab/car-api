import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Each spec file shares the same sqlite database, so run them serially.
    fileParallelism: false,
    setupFiles: ['./test/setup.ts'],
  },
});
