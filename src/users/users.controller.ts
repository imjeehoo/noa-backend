import { Controller, Get, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { User, UserProfile } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('@me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: User): UserProfile {
    return {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt,
    };
  }
}
