import { Controller, Get } from '@nestjs/common';
import { FirestoreDbService } from '../firebase/firestore-db.service';

@Controller('health')
export class HealthController {
  constructor(private readonly firestore: FirestoreDbService) {}

  @Get()
  check() {
    return {
      status: 'ok',
      service: 'lead-prep-api',
      firebaseProjectId: this.firestore.projectId,
      database: 'cloud-firestore',
      firestoreMode: this.firestore.getMode(),
      timestamp: new Date().toISOString(),
    };
  }
}
