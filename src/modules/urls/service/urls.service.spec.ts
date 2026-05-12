import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { UrlsService } from './urls.service';
import { Base62Service } from '../../../core/base62/base62.service';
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

describe('UrlsService', () => {
  let service: UrlsService;
  let repository: jest.Mocked<Repository<Url>>;
  let base62Service: jest.Mocked<Base62Service>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UrlsService,
        {
          provide: Base62Service,
          useValue: {
            encode: jest.fn().mockReturnValue(MOCK_SHORT_CODE),
          },
        },
        {
          provide: getRepositoryToken(Url),
          useValue: {
            findOneBy: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(UrlsService);
    repository = module.get(getRepositoryToken(Url));
    base62Service = module.get(Base62Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const urlDto = { url: MOCK_LONG_URL };

    it('should return existing short URL when longUrl already exists', async () => {
      repository.findOneBy.mockResolvedValue(mockUrl);

      const result = await service.create(urlDto);

      expect(repository.findOneBy).toHaveBeenCalledWith({
        longUrl: MOCK_LONG_URL,
      });
      expect(repository.save).not.toHaveBeenCalled();
      expect(result).toEqual({
        uuid: MOCK_UUID,
        originalUrl: MOCK_LONG_URL,
        shortUrl: MOCK_SHORT_CODE,
      });
    });

    it('should create a new short URL when longUrl does not exist', async () => {
      repository.findOneBy.mockResolvedValue(null);
      repository.create.mockReturnValue(mockUrl);
      repository.save.mockResolvedValue(mockUrl);

      const result = await service.create(urlDto);

      expect(repository.findOneBy).toHaveBeenCalledWith({
        longUrl: MOCK_LONG_URL,
      });
      expect(base62Service.encode).toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalledWith({
        longUrl: MOCK_LONG_URL,
        shortUrl: MOCK_SHORT_CODE,
      });
      expect(repository.save).toHaveBeenCalledWith(mockUrl);
      expect(result).toEqual({
        uuid: MOCK_UUID,
        originalUrl: MOCK_LONG_URL,
        shortUrl: MOCK_SHORT_CODE,
      });
    });

    it('should propagate unexpected repository errors', async () => {
      repository.findOneBy.mockResolvedValue(null);
      repository.create.mockReturnValue(mockUrl);
      repository.save.mockRejectedValue(new Error('connection lost'));

      await expect(service.create(urlDto)).rejects.toThrow('connection lost');
    });
  });

  describe('findAll', () => {
    it('should return paginated results with defaults', async () => {
      repository.find.mockResolvedValue([mockUrl]);

      const result = await service.findAll();

      expect(repository.find).toHaveBeenCalledWith({
        take: 20,
        skip: 0,
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual([mockUrl]);
    });

    it('should respect custom take and skip', async () => {
      repository.find.mockResolvedValue([]);

      await service.findAll(50, 10);

      expect(repository.find).toHaveBeenCalledWith({
        take: 50,
        skip: 10,
        order: { createdAt: 'DESC' },
      });
    });

    it('should cap take at 100', async () => {
      repository.find.mockResolvedValue([]);

      await service.findAll(500, 0);

      expect(repository.find).toHaveBeenCalledWith({
        take: 100,
        skip: 0,
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return the URL when found', async () => {
      repository.findOneBy.mockResolvedValue(mockUrl);

      const result = await service.findOne(MOCK_UUID);

      expect(repository.findOneBy).toHaveBeenCalledWith({ uuid: MOCK_UUID });
      expect(result).toEqual(mockUrl);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(MOCK_UUID)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('resolve', () => {
    it('should return the long URL for a valid short code', async () => {
      repository.findOneBy.mockResolvedValue(mockUrl);

      const result = await service.resolve(MOCK_SHORT_CODE);

      expect(repository.findOneBy).toHaveBeenCalledWith({
        shortUrl: MOCK_SHORT_CODE,
      });
      expect(result).toBe(MOCK_LONG_URL);
    });

    it('should throw NotFoundException for an unknown short code', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.resolve('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const newUrl = 'https://example.com/updated';

    it('should update and return the URL', async () => {
      const updated = { ...mockUrl, longUrl: newUrl };
      repository.findOneBy.mockResolvedValue(mockUrl);
      repository.save.mockResolvedValue(updated);

      const result = await service.update(MOCK_UUID, { url: newUrl });

      expect(repository.save).toHaveBeenCalledWith({
        ...mockUrl,
        longUrl: newUrl,
      });
      expect(result.longUrl).toBe(newUrl);
    });

    it('should throw NotFoundException if UUID does not exist', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.update(MOCK_UUID, { url: newUrl })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete the URL', async () => {
      repository.delete.mockResolvedValue({ affected: 1, raw: [] });

      await expect(service.remove(MOCK_UUID)).resolves.toBeUndefined();
      expect(repository.delete).toHaveBeenCalledWith({ uuid: MOCK_UUID });
    });

    it('should throw NotFoundException if UUID does not exist', async () => {
      repository.delete.mockResolvedValue({ affected: 0, raw: [] });

      await expect(service.remove(MOCK_UUID)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
