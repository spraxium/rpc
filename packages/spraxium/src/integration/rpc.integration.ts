import type { RpcModuleIntegration } from './interfaces/rpc-module-integration.interface';
import { RpcModuleLifecycle } from './rpc-module.lifecycle';

export const rpcIntegration: RpcModuleIntegration = {
  name: 'rpc',
  setup: (context) => new RpcModuleLifecycle(context.container),
};
