import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { defineConfig } from 'tsdown';

const execute = promisify(execFile);
const writer = fileURLToPath(new URL('./build/write-plugin-manifest.entry.ts', import.meta.url));

export default defineConfig(({ watch }) => ({
  entry: ['src/index.ts', 'src/rpc.plugin.ts'],

  format: ['esm'],
  fixedExtension: false,

  dts: true,

  clean: !watch,
  sourcemap: true,
  hash: false,

  async onSuccess(config, signal) {
    await execute(process.execPath, [writer, import.meta.dirname, config.outDir], { signal });
  },
}));
