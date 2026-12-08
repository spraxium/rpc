# @spraxium/rpc-protocol

The shared RPC v1 wire contract for `@spraxium/rpc`, `@spraxium/rpc-client`, and `@spraxium/rpc-server`. It ships the generated Protobuf messages and service descriptor, the JSON codec, and the TypeScript types used to describe RPC methods.

Most apps get this package through `@spraxium/rpc`, `@spraxium/rpc-client`, or `@spraxium/rpc-server`. Install it directly if you are working on another transport integration or need the shared codec or `.proto` files.

```sh
pnpm add @spraxium/rpc-protocol
```

```ts
import { DEFAULT_MAX_PAYLOAD_BYTES, decodeJson, encodeJson } from '@spraxium/rpc-protocol';

const bytes = encodeJson({ ready: true }, DEFAULT_MAX_PAYLOAD_BYTES);
const payload = decodeJson(bytes, DEFAULT_MAX_PAYLOAD_BYTES);
```

The wire schema is exported at `@spraxium/rpc-protocol/proto/spraxium/rpc/v1/gateway.proto` and maintained at `proto/spraxium/rpc/v1/gateway.proto` in the [RPC repository](https://github.com/spraxium/rpc). Published v1 clients and gateways use that same schema.

[RPC overview](https://spraxium.com/en/guide/rpc-overview) · [Repository](https://github.com/spraxium/rpc)
