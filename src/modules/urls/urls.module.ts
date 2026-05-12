import { Module } from '@nestjs/common';
import { UrlsService } from './service/urls.service';
import { UrlsController } from './controllers/urls.controller';
import { Base62Service } from '../..//core/base62/base62.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Url } from './entities/urls.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Url])],
  controllers: [UrlsController],
  providers: [UrlsService, Base62Service],
  exports: [UrlsService],
})
export class UrlsModule {}
