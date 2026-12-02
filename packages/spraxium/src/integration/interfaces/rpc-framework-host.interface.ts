import type { RpcConfig } from '../../configuration/interfaces/rpc-config.interface';

export interface RpcFrameworkHost {
  configuration(): Readonly<RpcConfig> | undefined;
  isShardChild(): boolean;
}
