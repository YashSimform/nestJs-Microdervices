import { NestFactory } from '@nestjs/core';
import { AuthModule } from './auth.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { Logger } from 'nestjs-pino';
import { ConfigService } from '@nestjs/config';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AuthModule);
  const configService = app.get(ConfigService);
  app.connectMicroservice({
    // transport: Transport.TCP,
    transport: Transport.RMQ,
    options: {
      // host: '0.0.0.0',
      // port: Number(configService.get<number>('TCP_PORT')) || 3002,
      urls: [configService.getOrThrow('RABBITMQ_URI')],
      queue: 'auth',
    },
  });
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );
  app.useLogger(app.get(Logger));
  await app.startAllMicroservices();
  const port = Number(configService.get<number>('HTTP_PORT')) || 3001;
  await app.listen(port, '0.0.0.0', () => {
    app.get(Logger).log(`Auth service is running on port ${port}`);
  });
}

bootstrap();
