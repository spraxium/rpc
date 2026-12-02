import type { ShardingManager } from 'discord.js';

import type { RpcConfig } from '../configuration/interfaces/rpc-config.interface';
import type { RpcConfigResolver } from '../configuration/rpc-config.resolver';
import { RpcShardDispatcher } from '../sharding/rpc-shard-dispatcher.service';
import { RpcRuntimeComposition } from './rpc-runtime.composition';

export class RpcParentGateway {
  constructor(private readonly resolver: RpcConfigResolver) {}

  async start(manager: ShardingManager, raw: Readonly<RpcConfig>): Promise<void | (() => Promise<void>)> {
    if (raw.enabled === false) return;

    const config = this.resolver.resolve(raw);

    if (typeof manager.totalShards !== 'number') throw new Error('Discord shard count was not resolved.');

    const dispatcher = new RpcShardDispatcher(manager.shards, manager.totalShards, config);
    await dispatcher.start();
    const server = RpcRuntimeComposition.createServer(config, dispatcher);

    try {
      await server.start();
    } catch (error) {
      await server.close();
      throw error;
    }

    return server.close.bind(server);
  }
}
