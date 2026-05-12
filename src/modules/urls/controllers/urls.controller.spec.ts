import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { UrlsController } from './urls.controller';
import { UrlsService } from '../service/urls.service';
import { Url } from '../entities/urls.entity';

const MOCK_UUID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
const MOCK_SHORT_CODE = '3dK9xQ';
const MOCK_LONG_URL = 'https://example.com/some/url/path';

const mockUrl: Url = {
  uuid: MOCK_UUID,
  longUrl: MOCK_LONG_URL,
  shortUrl: MOCK_SHORT_CODE,
  createdAt: new Date('2026-01-01'),
};

const mockResponseDto = {
  uuid: MOCK_UUID,
  originalUrl: MOCK_LONG_URL,
  shortUrl: MOCK_SHORT_CODE,
};

describe('UrlsController', () => {
  let controller: UrlsController;
  let service: jest.Mocked<UrlsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot()],
      controllers: [UrlsController],
      providers: [
        {
          provide: UrlsService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            resolve: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(UrlsController);
    service = module.get(UrlsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    const urlDto = { url: MOCK_LONG_URL };

    it('should create and return a short URL', async () => {
      service.create.mockResolvedValue(mockResponseDto);

      const result = await controller.create(urlDto);

      expect(service.create).toHaveBeenCalledWith(urlDto);
      expect(result).toEqual(mockResponseDto);
    });
  });

  describe('findAll', () => {
    it('should return URLs with default pagination', async () => {
      service.findAll.mockResolvedValue([mockUrl]);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalledWith(undefined, undefined);
      expect(result).toEqual([mockUrl]);
    });

    it('should parse and forward take/skip query params', async () => {
      service.findAll.mockResolvedValue([]);

      await controller.findAll('10', '5');

      expect(service.findAll).toHaveBeenCalledWith(10, 5);
    });
  });

  describe('findOne', () => {
    it('should return a URL by uuid', async () => {
      service.findOne.mockResolvedValue(mockUrl);

      const result = await controller.findOne(MOCK_UUID);

      expect(service.findOne).toHaveBeenCalledWith(MOCK_UUID);
      expect(result).toEqual(mockUrl);
    });

    it('should propagate NotFoundException from service', async () => {
      service.findOne.mockRejectedValue(new NotFoundException());

      await expect(controller.findOne(MOCK_UUID)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const updateDto = { url: 'https://example.com/updated' };

    it('should update and return the URL', async () => {
      const updated = { ...mockUrl, longUrl: updateDto.url };
      service.update.mockResolvedValue(updated);

      const result = await controller.update(MOCK_UUID, updateDto);

      expect(service.update).toHaveBeenCalledWith(MOCK_UUID, updateDto);
      expect(result.longUrl).toBe(updateDto.url);
    });

    it('should propagate NotFoundException from service', async () => {
      service.update.mockRejectedValue(new NotFoundException());

      await expect(controller.update(MOCK_UUID, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove the URL', async () => {
      service.remove.mockResolvedValue(undefined);

      await expect(controller.remove(MOCK_UUID)).resolves.toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith(MOCK_UUID);
    });

    it('should propagate NotFoundException from service', async () => {
      service.remove.mockRejectedValue(new NotFoundException());

      await expect(controller.remove(MOCK_UUID)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('resolve', () => {
    it('should return a redirect object with 301 status', async () => {
      service.resolve.mockResolvedValue(MOCK_LONG_URL);

      const result = await controller.resolve(MOCK_SHORT_CODE);

      expect(service.resolve).toHaveBeenCalledWith(MOCK_SHORT_CODE);
      expect(result).toEqual({ url: MOCK_LONG_URL, statusCode: 301 });
    });

    it('should propagate NotFoundException for unknown short codes', async () => {
      service.resolve.mockRejectedValue(new NotFoundException());

      await expect(controller.resolve('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
