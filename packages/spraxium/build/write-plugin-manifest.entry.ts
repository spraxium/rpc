import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { PluginDefinition } from '@spraxium/core';

import type { RpcPluginPackage } from './interfaces/rpc-plugin-package.interface.ts';

class RpcPluginManifestWriter {
  async write(directory: string, outDir: string): Promise<void> {
    const metadata: RpcPluginPackage = JSON.parse(await readFile(resolve(directory, 'package.json'), 'utf8'));
    const entry = metadata.exports['./spraxium-plugin'];
    const target = typeof entry === 'string' ? entry : (entry?.import ?? entry?.default);
    const output = metadata.exports['./spraxium.plugin.json'];
    if (!target?.startsWith('./') || !output?.startsWith('./')) {
      throw new Error('Export the RPC plugin and its manifest with package-relative paths.');
    }

    const { default: definition }: { default?: Pick<PluginDefinition, 'id' | 'manifest'> } = await import(
      pathToFileURL(this.buildPath(directory, outDir, target)).href
    );
    if (definition?.id !== metadata.name || definition.manifest?.id !== metadata.name) {
      throw new Error(
        `The RPC plugin and manifest must use the package name "${metadata.name}" as their ID.`,
      );
    }

    const compatibility = metadata.peerDependencies['@spraxium/core'];
    if (!compatibility || compatibility.startsWith('workspace:')) {
      throw new Error('Declare a published Core version range in the RPC peer dependencies.');
    }

    const manifest = {
      ...definition.manifest,
      version: metadata.version,
      description: metadata.description,
      compatibility,
    };
    const destination = this.buildPath(directory, outDir, output);

    await mkdir(dirname(destination), { recursive: true });
    const temporary = `${destination}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporary, `${JSON.stringify(manifest, null, 2)}\n`);
      await rename(temporary, destination);
    } finally {
      await rm(temporary, { force: true });
    }
  }

  private buildPath(directory: string, outDir: string, target: string): string {
    const dist = './dist/';
    return target.startsWith(dist)
      ? resolve(directory, outDir, target.slice(dist.length))
      : resolve(directory, target);
  }
}

const [directory, outDir] = process.argv.slice(2);
if (!directory || !outDir) throw new Error('Pass the RPC package and output directories.');

await new RpcPluginManifestWriter().write(directory, outDir);
