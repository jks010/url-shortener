import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Redirect,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { UrlsService } from '../service/urls.service';
import { UrlDto } from '../dto/create-url.dto';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller()
@UseGuards(ThrottlerGuard)
export class UrlsController {
  constructor(private readonly urlsService: UrlsService) {}

  @Post('urls')
  create(@Body() urlDto: UrlDto) {
    return this.urlsService.create(urlDto);
  }

  @Get('urls')
  findAll(@Query('take') take?: string, @Query('skip') skip?: string) {
    return this.urlsService.findAll(
      take ? parseInt(take, 10) : undefined,
      skip ? parseInt(skip, 10) : undefined,
    );
  }

  @Get('urls/:uuid')
  findOne(@Param('uuid', ParseUUIDPipe) uuid: string) {
    return this.urlsService.findOne(uuid);
  }

  @Patch('urls/:uuid')
  update(@Param('uuid', ParseUUIDPipe) uuid: string, @Body() urlDto: UrlDto) {
    return this.urlsService.update(uuid, urlDto);
  }

  @Delete('urls/:uuid')
  remove(@Param('uuid', ParseUUIDPipe) uuid: string) {
    return this.urlsService.remove(uuid);
  }

  @Get('r/:shortCode')
  @Redirect()
  async resolve(@Param('shortCode') shortCode: string) {
    const longUrl = await this.urlsService.resolve(shortCode);
    return { url: longUrl, statusCode: 301 };
  }
}
