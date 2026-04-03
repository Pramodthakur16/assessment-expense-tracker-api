import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// `compression` uses CommonJS `export = ...`, so a default import can be undefined at runtime
// unless `esModuleInterop` is enabled.
import compression = require('compression');
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('app.port', 3000);
  const apiPrefix = configService.get<string>('app.apiPrefix', 'api/v1');
  const nodeEnv = configService.get<string>('app.nodeEnv', 'development');

  // Security & compression middleware
  app.use(helmet());
  app.use(compression());
  app.enableCors();

  // Global route prefix (e.g. /api/v1)
  app.setGlobalPrefix(apiPrefix);

  // Global validation pipe — strips unknown fields, transforms types
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  // Global interceptors — order matters: logging wraps transform
  app.useGlobalInterceptors(new LoggingInterceptor(), new ResponseTransformInterceptor());

  // Global exception filter — all errors go through one consistent shape
  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger — only enabled outside production
  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('AI Expense Tracker API')
      .setDescription(
        'Natural language expense tracking powered by Groq AI.\n\n' +
          'All endpoints (except `/health`) require the `x-api-key` header.',
      )
      .setVersion('1.0')
      .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'x-api-key')
      .addSecurityRequirements('x-api-key')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  await app.listen(port);
  console.log(`\n🚀 Server running on http://localhost:${port}`);
  console.log(`📋 Environment: ${nodeEnv}`);
  if (nodeEnv !== 'production') {
    console.log(`📚 Swagger: http://localhost:${port}/${apiPrefix}/docs\n`);
  }
}

bootstrap();
