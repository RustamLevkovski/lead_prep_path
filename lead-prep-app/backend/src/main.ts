import 'dotenv/config';
import 'reflect-metadata';
import * as fs from 'node:fs';
import * as path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow Firebase Google Sign-In popup communication and external Google/Firebase scripts
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    }),
  );

  const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:4200,http://127.0.0.1:4200')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // In production (e.g. Render Web Service), serve the built Angular SPA from the same origin
  const spaCandidates = [
    path.resolve(__dirname, '..', '..', 'frontend', 'dist', 'lead-prep-frontend', 'browser'),
    path.resolve(process.cwd(), '..', 'frontend', 'dist', 'lead-prep-frontend', 'browser'),
  ];
  const spaDir = spaCandidates.find((dir) => fs.existsSync(path.join(dir, 'index.html')));

  if (spaDir) {
    const expressApp = app.getHttpAdapter().getInstance();
    expressApp.use(express.static(spaDir, { maxAge: '1h' }));
    expressApp.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(spaDir, 'index.html'));
      }
      return next();
    });
    console.log(`Serving Angular SPA from ${spaDir}`);
  }

  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(
    `Lead Prep API running at http://0.0.0.0:${port}/api (Firebase project: ${process.env.FIREBASE_PROJECT_ID || 'aurora-arena-poc'})`,
  );
}

bootstrap();
