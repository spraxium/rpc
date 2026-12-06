export interface RpcPluginPackage {
  readonly name: string;
  readonly version: string;
  readonly description?: string;
  readonly exports: {
    readonly './spraxium-plugin': string | { readonly import?: string; readonly default?: string };
    readonly './spraxium.plugin.json': string;
  };
  readonly peerDependencies: Readonly<Record<string, string>>;
}
