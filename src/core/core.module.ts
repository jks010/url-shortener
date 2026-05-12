import { Module } from '@nestjs/common';
import { GuardModule } from './guard/guard.module';
import { InfraModule } from './infra/infra.module';

@Module({
  imports: [GuardModule, InfraModule],
})
export class CoreModule {}
