import { INestApplication, ValidationPipe } from '@nestjs/common';

/**
 * Configuração global compartilhada entre o main.ts e os testes e2e,
 * para que os testes rodem com a mesma configuração da aplicação real.
 */
export function setupApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}
