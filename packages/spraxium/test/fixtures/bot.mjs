import 'reflect-metadata';

import { fileURLToPath } from 'node:url';

import { Module } from '@spraxium/common';
import { ModuleLoader, PluginResolver } from '@spraxium/core';
import { RpcHandler, RpcModule } from '@spraxium/rpc';
import { Client } from 'discord.js';

class GuildService {
  stats() {
    return { members: 42, shardId: Number(process.env.SHARDS ?? 0), pid: process.pid };
  }
}

class GuildHandler {
  constructor(guilds) {
    this.guilds = guilds;
  }

  stats() {
    return this.guilds.stats();
  }
}

Reflect.defineMetadata('design:paramtypes', [GuildService], GuildHandler);
RpcHandler('guild.stats', { routing: 'guild', permissions: ['guild:read'] })(
  GuildHandler.prototype,
  'stats',
  Object.getOwnPropertyDescriptor(GuildHandler.prototype, 'stats'),
);

class FeatureModule {}

Module({ providers: [GuildService], exports: [GuildService] })(FeatureModule);

class SharedModule {}

Module({ imports: [RpcModule] })(SharedModule);

class AppModule {}

Module({ imports: [FeatureModule, RpcModule, SharedModule], providers: [GuildHandler] })(AppModule);
const plugins = await new PluginResolver().resolve(
  {
    '@spraxium/rpc': {
      port: 0,
      token: 'test-credential-with-more-than-32-characters',
      permissions: ['guild:read'],
    },
  },
  fileURLToPath(new URL('.', import.meta.url)),
);
const client = new Client({ intents: [] });
const loader = new ModuleLoader();
loader.load(
  AppModule,
  client,
  new Map(plugins.map(({ definition, options }) => [definition.configToken, options])),
  plugins.map(({ definition }) => definition.module),
);
await loader.runBootHooks();
await loader.runReadyHooks(client);
process.send?.({ kind: 'test-ready' });
process.on('message', async (message) => {
  if (message?.kind !== 'test-stop') return;
  await loader.runShutdownHooks();
  await client.destroy();
  process.disconnect();
});
