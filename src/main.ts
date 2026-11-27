import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { setupApp } from './setup-app';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  setupApp(app);
  app.useStaticAssets(join(__dirname, '..', 'public'));

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  Logger.log(`Aplicação rodando em http://localhost:${port}`, 'Bootstrap');
}

void bootstrap();
