import { Module } from '@nestjs/common';
import { LobbiesModule } from './lobbies/lobbies.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [LobbiesModule, UsersModule, AuthModule],
})
export class AppModule {}
