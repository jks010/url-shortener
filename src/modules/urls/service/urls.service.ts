import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'node:crypto';

import { Url } from '../entities/urls.entity';
import { UrlDto, CreateUrlResponseDto } from '../dto/create-url.dto';
import { Base62Service } from '../../../core/base62/base62.service';

@Injectable()
export class UrlsService {
  private readonly logger = new Logger(UrlsService.name);

  constructor(
    private readonly base62Service: Base62Service,
    @InjectRepository(Url)
    private readonly urlRepository: Repository<Url>,
  ) {}

  async create(urlDto: UrlDto): Promise<CreateUrlResponseDto> {
    const existing = await this.urlRepository.findOneBy({
      longUrl: urlDto.url,
    });

    if (existing) {
      this.logger.log(`Returning existing short URL for: ${urlDto.url}`);
      return this.toResponseDto(existing);
    }

    const shortCode = this.generateShortCode();

    const url = this.urlRepository.create({
      longUrl: urlDto.url,
      shortUrl: shortCode,
    });

    await this.urlRepository.save(url);
    this.logger.log(`Created short URL: ${shortCode} -> ${urlDto.url}`);

    return this.toResponseDto(url);
  }

  async findAll(take = 20, skip = 0): Promise<Url[]> {
    return this.urlRepository.find({
      take: Math.min(take, 100),
      skip,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(uuid: string): Promise<Url> {
    const url = await this.urlRepository.findOneBy({ uuid });
    if (!url) {
      throw new NotFoundException(`URL with uuid ${uuid} not found`);
    }
    return url;
  }

  async resolve(shortCode: string): Promise<string> {
    const url = await this.urlRepository.findOneBy({ shortUrl: shortCode });
    if (!url) {
      throw new NotFoundException('Short URL not found');
    }
    return url.longUrl;
  }

  async update(uuid: string, urlDto: UrlDto): Promise<Url> {
    const url = await this.findOne(uuid);
    url.longUrl = urlDto.url;
    return this.urlRepository.save(url);
  }

  async remove(uuid: string): Promise<void> {
    const result = await this.urlRepository.delete({ uuid });
    if (result.affected === 0) {
      throw new NotFoundException(`URL with uuid ${uuid} not found`);
    }
  }

  private generateShortCode(): string {
    const id = randomBytes(6).readUIntBE(0, 6);
    return this.base62Service.encode(id);
  }

  private toResponseDto(url: Url): CreateUrlResponseDto {
    return {
      uuid: url.uuid,
      originalUrl: url.longUrl,
      shortUrl: url.shortUrl,
    };
  }
}
