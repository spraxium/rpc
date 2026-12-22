# @spraxium/rpc

## 0.12.1

### Patch Changes

- 2ad047b: Update Koa in the RPC example and refresh the workspace versions of Vite, Vitest and semver. The RPC API and wire format are unchanged.
- Updated dependencies [2ad047b]
  - @spraxium/rpc-protocol@0.12.1
  - @spraxium/rpc-server@0.12.1

## 0.12.0

### Minor Changes

- Support the Spraxium 0.12 framework and verify that the bot adapter ships its plugin manifest. Keep the RPC examples on the supported Node.js release lines and update the package metadata.

### Patch Changes

- @spraxium/rpc-protocol@0.12.0
- @spraxium/rpc-server@0.12.0

## 0.11.0

### Minor Changes

- Support the Spraxium 0.11.0 plugin contract. Load the RPC adapter by package name and initialize its worker or shard-manager gateway with the application’s options.

## 0.10.0

- Run authenticated provider methods in a Spraxium bot and route guild calls to the owning shard.
- Use framework 0.10.x and Discord.js 14.28.1 or a compatible 14.x release.
- See the [HTTP migration guide](https://spraxium.com/en/guide/rpc-http-migration) to move an existing route to RPC.
