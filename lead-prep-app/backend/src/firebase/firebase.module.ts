import { Global, Module } from '@nestjs/common';
import { FirestoreDbService } from './firestore-db.service';

@Global()
@Module({
  providers: [FirestoreDbService],
  exports: [FirestoreDbService],
})
export class FirebaseModule {}
