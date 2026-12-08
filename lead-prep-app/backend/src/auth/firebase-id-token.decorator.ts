import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const FirebaseIdToken = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request.idToken as string | undefined;
  },
);
