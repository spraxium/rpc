import { Module } from '@spraxium/common';

import { GuildModule } from './guild.module.ts';
import { TicketsModule } from './tickets.module.ts';

@Module({ imports: [GuildModule, ...(process.env.NEST_RPC_TOKEN ? [TicketsModule] : [])] })
export class AppModule {}
