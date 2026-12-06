import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { defineConfig } from 'tsdown';

const execute = promisify(execFile);
const writer = fileURLToPath(new URL('./build/write-plugin-manifest.entry.ts', import.meta.url));

export default defineConfig(({ watch }) => {
  let previousWrite = Promise.resolve();

  return {
    entry: ['src/index.ts', 'src/rpc.plugin.ts'],

    format: ['esm'],
    fixedExtension: false,

    dts: true,

    clean: !watch,
    sourcemap: true,
    hash: false,

    hooks: {
      'build:done'({ options: { outDir } }) {
        const write = previousWrite.then(async () => {
          await execute(process.execPath, [writer, import.meta.dirname, outDir]);
        });
        // Report this write's error to tsdown and still run the next write.
        previousWrite = write.catch(() => {});
        return write;
      },
    },
  };
});
