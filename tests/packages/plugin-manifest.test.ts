import { execFile } from 'node:child_process';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { expect, it } from 'vitest';
import { pnpm } from './pnpm';

const execute = promisify(execFile);
const tar =
  process.platform === 'win32' ? join(process.env.SystemRoot ?? 'C:/Windows', 'System32', 'tar.exe') : 'tar';

it('ships the RPC discovery manifest with the package version and Core peer range', async () => {
  const adapter = fileURLToPath(new URL('../../packages/spraxium/', import.meta.url));
  const temporary = await realpath(tmpdir());
  const directory = await mkdtemp(join(temporary, 'spraxium-rpc-manifest-'));
  if (dirname(directory) !== temporary || !basename(directory).startsWith('spraxium-rpc-manifest-'))
    throw new Error('Unexpected manifest test directory.');

  try {
    const archive = join(directory, 'rpc.tgz');
    await pnpm(['pack', '--out', archive], adapter);
    const { stdout: packageJson } = await execute(tar, ['-xOf', archive, 'package/package.json']);
    const metadata: {
      name: string;
      version: string;
      description: string;
      exports: Record<string, string>;
      peerDependencies: Record<string, string>;
    } = JSON.parse(packageJson);

    expect(metadata.name).toBe('@spraxium/rpc');
    expect(metadata.exports['./spraxium.plugin.json']).toBe('./dist/spraxium.plugin.json');
    const { stdout: manifest } = await execute(tar, ['-xOf', archive, 'package/dist/spraxium.plugin.json']);
    expect(JSON.parse(manifest)).toMatchObject({
      apiVersion: 1,
      id: metadata.name,
      version: metadata.version,
      description: metadata.description,
      compatibility: metadata.peerDependencies['@spraxium/core'],
      schema: { type: 'object' },
      defaults: {},
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
