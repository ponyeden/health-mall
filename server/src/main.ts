import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = Number(process.env.PORT) || 3002;
  await app.listen(port, '127.0.0.1');
  console.log(`API ready:`);
  console.log(`  ping   http://127.0.0.1:${port}/ping`);
  console.log(`  health http://127.0.0.1:${port}/health`);
}
bootstrap().catch((err) => {
  console.error('启动失败:', err);
  process.exit(1);
});
