import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { FirebaseTokenService } from './firebase-token.service';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(private readonly firebaseTokenService: FirebaseTokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers?.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Authorization header with Bearer Firebase ID token is required.');
    }

    const token = authHeader.slice(7).trim();
    const user = await this.firebaseTokenService.verifyIdToken(token);
    request.user = user;
    request.idToken = token;
    return true;
  }
}
