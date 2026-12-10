<div align="center">
  <img src=".github/assets/spraxium-logo.png" alt="Spraxium logo" width="88" />
  <h1>Spraxium RPC</h1>
  <p>Connect a Spraxium bot and a Node.js backend with typed RPC.</p>
  <p><a href="https://spraxium.com/en/guide/rpc-overview">Documentation</a></p>
</div>

Use RPC when a separate process needs something from your Spraxium bot. A dashboard can ask for a guild's name and get JSON back. The Discord token stays in the bot.

Put `@spraxium/rpc` in the bot and `@spraxium/rpc-client` in your backend. Use Spraxium framework 0.12.x and Node.js 22.23.4+, 24.22.1+, or 26.12.1+ within each major line. Follow the three files under [First call](#first-call). For a web project with `@spraxium/http`, keep the route in your backend and [move the bot call](#migrate-from-http). [Full guide](https://spraxium.com/en/guide/rpc-quickstart) · [HTTP migration](https://spraxium.com/en/guide/rpc-http-migration)

For two-way calls where the bot also calls your backend, run [`@spraxium/rpc-server`](packages/server) in the backend and use [`@spraxium/rpc-client`](packages/client) in the bot. It runs a separate gateway with its own URL and token. [Node.js server guide](https://spraxium.com/en/guide/rpc-node-server) · [Two-way NestJS guide](https://spraxium.com/en/guide/rpc-nestjs-two-way)

## Packages

| Package | Description |
| --- | --- |
| [`@spraxium/rpc`](packages/spraxium) | Official RPC plugin for Spraxium Discord bots with authenticated ConnectRPC handlers and native shard routing |
| [`@spraxium/rpc-client`](packages/client) | Standalone typed Node.js RPC client for calling bots and gateways without `discord.js` |
| [`@spraxium/rpc-server`](packages/server) | Standalone authenticated ConnectRPC server for Node.js backends receiving calls from bots or services |
| [`@spraxium/rpc-protocol`](packages/protocol) | Shared Protobuf gateway schema and JSON wire contract for v1 clients and gateways |

## First call

~~~sh
# Bot
pnpm add @spraxium/rpc

# Backend
pnpm add @spraxium/rpc-client
~~~

Generate a secret and set it as `SPRAXIUM_RPC_TOKEN` in both processes.

~~~sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
~~~

**Bot · `spraxium.config.ts`**

~~~ts
import { defineConfig } from '@spraxium/core';

export default defineConfig({
  plugins: {
    '@spraxium/rpc': {
      token: process.env.SPRAXIUM_RPC_TOKEN ?? '',
      permissions: ['bot:read'],
    },
  },
});
~~~

**Bot · `app.module.ts`**

~~~ts
import { Injectable, Module } from '@spraxium/common';
import { RpcHandler } from '@spraxium/rpc';

@Injectable()
class HealthService {
  @RpcHandler('bot.health', {
    routing: 'singleton',
    permissions: ['bot:read'],
  })
  health() {
    return { ready: true };
  }
}

@Module({ providers: [HealthService] })
export class AppModule {}
~~~

Start the bot as usual using this module. Keep any imports and providers you already use.

**Backend · `check-bot.ts`**

~~~ts
import { createRpcClient } from '@spraxium/rpc-client';

type BotRpc = {
  'bot.health': { input: null; output: { ready: boolean } };
};

const rpc = createRpcClient<BotRpc>({
  url: 'http://127.0.0.1:4300',
  token: process.env.SPRAXIUM_RPC_TOKEN ?? '',
});

try {
  const status = await rpc.call('bot.health', null, { timeoutMs: 3_000 });
  console.log(status.ready);
} finally {
  rpc.close();
}
~~~

This prints `true`. Keep the service token in the backend. Use HTTPS when the processes run on different hosts.

## Migrate from HTTP

Keep your public URL, such as `GET /guilds/:guildId`, in the backend. Check the user's access there. Replace the bot's `BotBridge.getGuild(guildId)` call with a handler like this one.

~~~ts
import { Inject, Injectable } from '@spraxium/common';
import { Code, RpcError, RpcHandler } from '@spraxium/rpc';
import { Client } from 'discord.js';

@Injectable()
export class GuildRpcService {
  constructor(@Inject(Client) private readonly discord: Client) {}

  @RpcHandler('guild.get', { routing: 'guild', permissions: ['guild:read'] })
  guild({ guildId }: { guildId: string }) {
    const guild = this.discord.guilds.cache.get(guildId);
    if (!guild) throw new RpcError('Guild not found.', Code.NotFound);

    return { id: guild.id, name: guild.name };
  }
}
~~~

Register `GuildRpcService` and give the backend's credential `guild:read`. Call it from the route after the user check. A typed client can declare `'guild.get': { input: { guildId: string }; output: { id: string; name: string } }` in its contract.

~~~ts
const guild = await rpc.call('guild.get', { guildId }, { timeoutMs: 3_000 });
~~~

After moving your last route, remove `HttpModule`, `defineHttp` and `@spraxium/http`.

All examples are written in TypeScript. Run `pnpm build`, then start the bot and one backend. The standalone client example (`examples/node-client`) includes an ESM entry point (`src/main.ts`) and a CommonJS entry point built from `src/commonjs.cts`. [Examples guide](https://spraxium.com/en/guide/rpc-backends) · [Example source](examples) · [Migration skill](SKILL.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

The migration walkthrough shows how to move routes one at a time and keep their access checks. [English](https://spraxium.com/en/guide/rpc-http-migration) · [Português](https://spraxium.com/pt/guide/rpc-http-migration) · [Español](https://spraxium.com/es/guide/rpc-http-migration)
