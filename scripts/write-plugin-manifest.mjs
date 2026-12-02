import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const metadata = JSON.parse(await readFile('package.json', 'utf8'));
const entry = metadata.exports?.['./spraxium-plugin']?.import;
if (!entry) throw new Error('Export ./spraxium-plugin with an import target in package.json.');
const { default: definition } = await import(pathToFileURL(resolve(entry)).href);
if (definition?.id !== metadata.name || definition.manifest?.id !== metadata.name) {
  throw new Error('The plugin definition and manifest IDs must match package.json name.');
}
const manifest = {
  ...definition.manifest,
  version: metadata.version,
  description: metadata.description,
  compatibility: metadata.peerDependencies?.['@spraxium/core'],
};
await writeFile('dist/spraxium.plugin.json', `${JSON.stringify(manifest, null, 2)}\n`);
