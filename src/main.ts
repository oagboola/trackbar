import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

try {
  process.loadEnvFile();
} catch {
  // No .env file: use the environment as provided.
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // The browser calls the API directly from the web app's origin (ADR-002).
  // Only that origin may send credentials (cookies).
  app.enableCors({
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  });

  // Close DB connections cleanly on SIGTERM (e.g. during a deployment).
  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
