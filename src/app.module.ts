import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ApiKeyGuard } from './common/guards/api-key.guard';
import aiConfig from './config/ai.config';
import appConfig from './config/app.config';
import { configValidationSchema } from './config/config.validation';
import databaseConfig from './config/database.config';
import { DatabaseModule } from './database/database.module';
import { ExpensesModule } from './modules/expenses/expenses.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, aiConfig],
      validationSchema: configValidationSchema,
      validationOptions: { abortEarly: true },
    }),
    DatabaseModule,
    ExpensesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global API key guard — routes marked @Public() are exempted
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
  ],
})
export class AppModule {}
