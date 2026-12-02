import { Inject, Injectable, Optional } from '@spraxium/common';
import { isShardChild } from '@spraxium/core';

import type { RpcConfig } from '../configuration/interfaces/rpc-config.interface';
import { RPC_CONFIG } from '../configuration/rpc-config.token';
import type { RpcFrameworkHost } from './interfaces/rpc-framework-host.interface';

@Injectable()
export class SpraxiumRpcHost implements RpcFrameworkHost {
  constructor(@Optional() @Inject(RPC_CONFIG) private readonly options?: Readonly<RpcConfig>) {}

  configuration(): Readonly<RpcConfig> | undefined {
    return this.options;
  }

  isShardChild(): boolean {
    return isShardChild();
  }
}
