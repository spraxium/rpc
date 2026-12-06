import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['packages/spraxium/test/process.test.ts'] } });
