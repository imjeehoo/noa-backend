export class Lobby {
  code: string;
  name: string;
  status: 'idle' | 'playing';
  players: Player[];
  maxPlayerCount: number;
  createdAt: number;
}

export class Player {
  id: string;
  name: string;
  isHost: boolean;
}
