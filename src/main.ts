import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  await app.listen(process.env.PORT ?? 3000);
  const port = configService.get<number>('app.port') || 3000;

  await app.listen(port);
  console.log(` App corriendo en http://localhost:${port}`);
}
bootstrap();
