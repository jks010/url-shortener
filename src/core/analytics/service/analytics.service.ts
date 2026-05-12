import { Injectable } from '@nestjs/common';
import { CreateAnalyticsDto, UpdateAnalyticsDto } from '../dto/index';

@Injectable()
export class AnalyticsService {
  create(createAnalyticsDto: CreateAnalyticsDto) {
    return `This action adds a new analytics with ${createAnalyticsDto.counter}`;
  }

  findAll() {
    return `This action returns all analytics`;
  }

  findOne(id: number) {
    return `This action returns a #${id} analytics`;
  }

  update(id: number, updateAnalyticsDto: UpdateAnalyticsDto) {
    return `This action updates a #${id} analytics for ${updateAnalyticsDto.counter}`;
  }

  remove(id: number) {
    return `This action removes a #${id} analytics`;
  }
}
