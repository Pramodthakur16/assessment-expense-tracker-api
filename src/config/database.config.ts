import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'better-sqlite3',
    database: process.env.DB_PATH ?? './database.sqlite',
    autoLoadEntities: true,
    synchronize: false,
    migrations: ['dist/database/migrations/**/*.js'],
    migrationsRun: false,
    logging: process.env.NODE_ENV === 'development',
  }),
);
