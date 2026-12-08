import { Body, Controller, Delete, ForbiddenException, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsEmail } from 'class-validator';
import { CurrentUser } from './current-user.decorator';
import { FirebaseAuthGuard } from './firebase-auth.guard';
import { AuthenticatedUser } from './firebase-token.service';
import { WhitelistGuard } from './whitelist.guard';
import { WhitelistService } from './whitelist.service';

class AddWhitelistEmailDto {
  @IsEmail()
  email: string;
}

@Controller('auth')
@UseGuards(FirebaseAuthGuard, WhitelistGuard)
export class AuthController {
  constructor(private readonly whitelistService: WhitelistService) {}

  @Get('me')
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return {
      ...user,
      whitelisted: true,
      isAdmin: this.whitelistService.isAdmin(user.email),
    };
  }

  @Get('whitelist')
  listWhitelist(@CurrentUser() user: AuthenticatedUser) {
    if (!this.whitelistService.isAdmin(user.email)) {
      throw new ForbiddenException('Only whitelist administrators can view the full whitelist.');
    }
    return {
      entries: this.whitelistService.getAllAllowed(),
    };
  }

  @Post('whitelist')
  addWhitelist(@CurrentUser() user: AuthenticatedUser, @Body() dto: AddWhitelistEmailDto) {
    if (!this.whitelistService.isAdmin(user.email)) {
      throw new ForbiddenException('Only whitelist administrators can add emails.');
    }
    return {
      entries: this.whitelistService.addEmail(dto.email),
    };
  }

  @Delete('whitelist/:email')
  removeWhitelist(@CurrentUser() user: AuthenticatedUser, @Param('email') email: string) {
    if (!this.whitelistService.isAdmin(user.email)) {
      throw new ForbiddenException('Only whitelist administrators can remove emails.');
    }
    return {
      entries: this.whitelistService.removeEmail(decodeURIComponent(email)),
    };
  }
}
