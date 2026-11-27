import { Module } from '@nestjs/common';
import { CalculateImcUseCase } from './application/calculate-imc.use-case';
import { RangeImcClassifier } from './application/range-imc-classifier';
import { StandardImcCalculator } from './application/standard-imc-calculator';
import { ImcCalculator } from './domain/imc-calculator';
import { ImcClassifier } from './domain/imc-classifier';
import { DEFAULT_IMC_RANGES, IMC_RANGES } from './domain/imc-range';
import { ImcController } from './presentation/imc.controller';

@Module({
  controllers: [ImcController],
  providers: [
    CalculateImcUseCase,
    { provide: ImcCalculator, useClass: StandardImcCalculator },
    { provide: ImcClassifier, useClass: RangeImcClassifier },
    { provide: IMC_RANGES, useValue: DEFAULT_IMC_RANGES },
  ],
})
export class ImcModule {}
