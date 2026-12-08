import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthenticatedUser } from './firebase-token.service';
import { WhitelistService } from './whitelist.service';

@Injectable()
export class WhitelistGuard implements CanActivate {
  constructor(private readonly whitelistService: WhitelistService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: AuthenticatedUser | undefined = request.user;

    if (!user || !this.whitelistService.isAllowed(user.email)) {
      throw new ForbiddenException({
        statusCode: 403,
        code: 'NOT_WHITELISTED',
        email: user?.email || null,
        message:
          'Access restricted: your Google account is not on the approved whitelist for EPAM Lead Prep.',
      });
    }

    return true;
  }
}
