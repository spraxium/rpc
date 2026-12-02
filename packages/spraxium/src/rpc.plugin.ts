import { definePlugin } from '@spraxium/core';

import type { RpcConfig } from './configuration/interfaces/rpc-config.interface';
import { rpcSchema } from './configuration/rpc.schema';
import { RpcConfigResolver } from './configuration/rpc-config.resolver';
import { RPC_CONFIG } from './configuration/rpc-config.token';
import { RpcParentGateway } from './integration/rpc-parent.gateway';
import { RpcModule } from './rpc.module';

export default definePlugin<RpcConfig>({
  id: '@spraxium/rpc',

  module: RpcModule,
  configToken: RPC_CONFIG,

  schema: rpcSchema,

  onShardingManager(manager, options) {
    return new RpcParentGateway(new RpcConfigResolver()).start(manager, options);
  },
});
