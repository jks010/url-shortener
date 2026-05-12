import { Test, TestingModule } from '@nestjs/testing';
import { Base62Service } from './base62.service';

describe('Base62Service', () => {
  let service: Base62Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Base62Service],
    }).compile();

    service = module.get<Base62Service>(Base62Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
