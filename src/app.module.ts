import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoreModule } from './core/core.module';
import { UrlsModule } from './modules/urls/urls.module';
import { AnalyticsModule } from './core/analytics/analytics.module';
import { Base62Service } from './core/base62/base62.service';
import { Url } from './modules/urls/entities/urls.entity';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    UrlsModule,
    AnalyticsModule,
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: parseInt(process.env.POSTGRES_PORT || '5436'),
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      entities: [Url],
      synchronize: false,
    }),
    CoreModule,
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 10,
        },
      ],
    }),
  ],
  providers: [Base62Service],
})
export class AppModule {
  constructor() {}
}
