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

  const expressApp = app.getHttpAdapter().getInstance();
  const firebaseProjectId = process.env.FIREBASE_PROJECT_ID || 'lead-path';

  // Same-origin reverse proxy for Firebase Auth (/__/auth/* and /__/firebase/*)
  // Required for iOS Safari & iOS PWA signInWithRedirect (avoids third-party cookie / ITP blocking)
  expressApp.use(['/__/auth', '/__/firebase'], async (req: Request, res: Response) => {
    try {
      const targetUrl = `https://${firebaseProjectId}.firebaseapp.com${req.originalUrl}`;
      const forwardHeaders: Record<string, string> = {};
      for (const [key, value] of Object.entries(req.headers)) {
        const lower = key.toLowerCase();
        if (['host', 'connection', 'content-length', 'accept-encoding'].includes(lower)) continue;
        if (typeof value === 'string') forwardHeaders[key] = value;
        else if (Array.isArray(value)) forwardHeaders[key] = value.join(', ');
      }

      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers: forwardHeaders,
        redirect: 'manual',
      });

      res.status(upstream.status);
      upstream.headers.forEach((value, key) => {
        const lower = key.toLowerCase();
        if (['content-encoding', 'transfer-encoding', 'connection'].includes(lower)) return;
        res.setHeader(key, value);
      });

      const buf = Buffer.from(await upstream.arrayBuffer());
      res.send(buf);
    } catch (err) {
      res.status(502).send(`Firebase Auth proxy error: ${err instanceof Error ? err.message : 'failed'}`);
    }
  });

  // In production (e.g. Render Web Service), serve the built Angular SPA from the same origin
  const spaCandidates = [
    path.resolve(__dirname, '..', '..', 'frontend', 'dist', 'lead-prep-frontend', 'browser'),
    path.resolve(process.cwd(), '..', 'frontend', 'dist', 'lead-prep-frontend', 'browser'),
  ];
  const spaDir = spaCandidates.find((dir) => fs.existsSync(path.join(dir, 'index.html')));

  if (spaDir) {
    expressApp.use(express.static(spaDir, { maxAge: '1h' }));
    expressApp.use((req: Request, res: Response, next: NextFunction) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/api') &&
        !req.path.startsWith('/__/auth') &&
        !req.path.startsWith('/__/firebase')
      ) {
        return res.sendFile(path.join(spaDir, 'index.html'));
      }
      return next();
    });
    console.log(`Serving Angular SPA from ${spaDir}`);
  }

  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(
    `Lead Prep API running at http://0.0.0.0:${port}/api (Firebase project: ${process.env.FIREBASE_PROJECT_ID || 'lead-path'})`,
  );
}

bootstrap();
