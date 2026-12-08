import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'lead-prep-api',
      firebaseProjectId: process.env.FIREBASE_PROJECT_ID || 'aurora-arena-poc',
      timestamp: new Date().toISOString(),
    };
  }
}
