import { Injectable } from '@nestjs/common';
import { CreateLobbyDto } from './dto/create-lobby.dto';
import { LobbiesRepository } from './lobbies.repository';
import type { User } from 'src/users/entities/user.entity';
import { Lobby } from './entities/lobby.entity';

@Injectable()
export class LobbiesService {
  constructor(private readonly lobbiesRepository: LobbiesRepository) {}

  create(user: User, createLobbyDto: CreateLobbyDto): Lobby {
    const lobby = this.lobbiesRepository.create(createLobbyDto);
    this.lobbiesRepository.addPlayer(user, lobby.code, true);
    return lobby;
  }

  findAll(): Lobby[] {
    return this.lobbiesRepository.findAll();
  }

  findOne(code: string): Lobby | undefined {
    return this.lobbiesRepository.findOne(code);
  }

  join(user: User, code: string): Lobby {
    return this.lobbiesRepository.addPlayer(user, code, false);
  }

  leave(user: User, code: string): Lobby {
    return this.lobbiesRepository.removePlayer(user, code);
  }

  remove(user: User, code: string): void {
    this.lobbiesRepository.removePlayer(user, code);
    return this.lobbiesRepository.delete(code);
  }
}
