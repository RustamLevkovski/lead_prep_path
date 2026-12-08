import { Global, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { FirebaseAuthGuard } from './firebase-auth.guard';
import { FirebaseTokenService } from './firebase-token.service';
import { WhitelistGuard } from './whitelist.guard';
import { WhitelistService } from './whitelist.service';

@Global()
@Module({
  controllers: [AuthController],
  providers: [FirebaseTokenService, WhitelistService, FirebaseAuthGuard, WhitelistGuard],
  exports: [FirebaseTokenService, WhitelistService, FirebaseAuthGuard, WhitelistGuard],
})
export class AuthModule {}
