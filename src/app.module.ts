import { Module } from '@nestjs/common';
import { ImcModule } from './imc/imc.module';

@Module({
  imports: [ImcModule],
})
export class AppModule {}
