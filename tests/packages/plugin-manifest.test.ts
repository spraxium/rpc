import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

it('emits the RPC plugin discovery manifest with the package version and Core peer range', async () => {
  const directory = new URL('../../packages/spraxium/', import.meta.url);
  const metadata: {
    name: string;
    version: string;
    description: string;
    exports: Record<string, string>;
    peerDependencies: Record<string, string>;
  } = JSON.parse(await readFile(new URL('package.json', directory), 'utf8'));
  const manifest: unknown = JSON.parse(
    await readFile(new URL(metadata.exports['./spraxium.plugin.json'], directory), 'utf8'),
  );

  expect(manifest).toMatchObject({
    apiVersion: 1,
    id: metadata.name,
    version: metadata.version,
    description: metadata.description,
    compatibility: metadata.peerDependencies['@spraxium/core'],
    schema: { type: 'object' },
    defaults: {},
  });
});
