import { Module } from '@nestjs/common';
import { LobbiesService } from './lobbies.service';
import { LobbiesController } from './lobbies.controller';
import {
  InMemoryLobbiesRepository,
  LobbiesRepository,
} from './lobbies.repository';

@Module({
  controllers: [LobbiesController],
  providers: [
    LobbiesService,
    {
      provide: LobbiesRepository,
      useClass: InMemoryLobbiesRepository,
    },
  ],
})
export class LobbiesModule {}
