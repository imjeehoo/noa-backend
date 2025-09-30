import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { LobbiesService } from './lobbies.service';
import { CreateLobbyDto } from './dto/create-lobby.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { User } from 'src/users/entities/user.entity';
import { Lobby } from './entities/lobby.entity';

@Controller('lobbies')
export class LobbiesController {
  constructor(private readonly lobbiesService: LobbiesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @CurrentUser() user: User,
    @Body() createLobbyDto: CreateLobbyDto,
  ): Lobby {
    return this.lobbiesService.create(user, createLobbyDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(): Lobby[] {
    return this.lobbiesService.findAll();
  }

  @Get(':code')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('code') code: string): Lobby | undefined {
    return this.lobbiesService.findOne(code);
  }

  @Post(':code/join')
  @UseGuards(JwtAuthGuard)
  join(@Param('code') code: string, @CurrentUser() user: User): Lobby {
    return this.lobbiesService.join(user, code);
  }

  @Post(':code/leave')
  @UseGuards(JwtAuthGuard)
  leave(@Param('code') code: string, @CurrentUser() user: User): Lobby {
    return this.lobbiesService.leave(user, code);
  }

  @Delete(':code')
  @UseGuards(JwtAuthGuard)
  remove(@Param('code') code: string, @CurrentUser() user: User): void {
    return this.lobbiesService.remove(user, code);
  }
}
