import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');

  try {
    logger.log('🚀 Iniciando aplicação...');
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log'],
    });
    // Configurar CORS
    app.enableCors({
      origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
      credentials: true,
    });
    // Configurar pipes globais
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );
    // Configurar Swagger
    const config = new DocumentBuilder()
      .setTitle('API NestJS')
      .setDescription('API desenvolvida com NestJS seguindo arquitetura Onion')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    // Configurar prefixo global
    app.setGlobalPrefix('api');
    // Configurar graceful shutdown
    app.enableShutdownHooks();

    const port = process.env.APP_PORT || 3000;
    await app.listen(port);

    logger.log(`🚀 Aplicação rodando na porta ${port}`);
    logger.log(
      `📚 Documentação disponível em http://localhost:${port}/api/docs`,
    );

    // Tratar sinais de shutdown
    process.on('SIGTERM', () => {
      logger.log('🛑 SIGTERM received, shutting down gracefully...');
      void app.close().then(() => process.exit(0));
    });

    process.on('SIGINT', () => {
      logger.log('🛑 SIGINT received, shutting down gracefully...');
      void app.close().then(() => process.exit(0));
    });
  } catch (error) {
    logger.error('❌ Erro ao inicializar a aplicação:', error);
    process.exit(1);
  }
}

bootstrap().catch(error => {
  const logger = new Logger('Bootstrap');
  logger.error('❌ Erro fatal durante o bootstrap:', error);
  process.exit(1);
});
