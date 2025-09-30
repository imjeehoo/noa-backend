import { Lobby } from './entities/lobby.entity';
import { CreateLobbyDto } from './dto/create-lobby.dto';
import { Injectable } from '@nestjs/common';
import { User } from 'src/users/entities/user.entity';

export abstract class LobbiesRepository {
  abstract create(lobby: CreateLobbyDto): Lobby;
  abstract findAll(): Lobby[];
  abstract findOne(code: string): Lobby | undefined;
  abstract addPlayer(user: User, code: string, isHost: boolean): Lobby;
  abstract removePlayer(user: User, code: string): Lobby;
  abstract delete(code: string): void;
}

@Injectable()
export class InMemoryLobbiesRepository extends LobbiesRepository {
  private lobbies: Map<string, Lobby> = new Map();

  override create(createLobbyDto: CreateLobbyDto): Lobby {
    const code = this.generateCode();
    const lobby = {
      code,
      name: createLobbyDto.name,
      status: 'idle' as const,
      players: [],
      maxPlayerCount: createLobbyDto.maxPlayerCount,
      createdAt: Date.now(),
    };
    this.lobbies.set(code, lobby);
    return lobby;
  }

  override findAll(): Lobby[] {
    return Array.from(this.lobbies.values());
  }

  override findOne(code: string): Lobby | undefined {
    return this.lobbies.get(code);
  }

  override addPlayer(user: User, code: string, isHost: boolean): Lobby {
    const lobby = this.lobbies.get(code);
    if (!lobby) {
      throw new Error('Lobby not found');
    }
    lobby.players.push({ id: user.id, name: user.username, isHost });
    return lobby;
  }

  override removePlayer(user: User, code: string): Lobby {
    const lobby = this.lobbies.get(code);
    if (!lobby) {
      throw new Error('Lobby not found');
    }
    lobby.players = lobby.players.filter((player) => player.id !== user.id);
    return lobby;
  }

  override delete(code: string): void {
    this.lobbies.delete(code);
  }

  private generateCode(): string {
    let code = Math.random().toString(36).substring(2, 8);
    while (this.lobbies.has(code)) {
      code = Math.random().toString(36).substring(2, 8);
    }
    return code;
  }
}
