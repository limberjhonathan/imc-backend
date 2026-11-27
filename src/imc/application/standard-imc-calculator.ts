import { Injectable } from '@nestjs/common';
import { ImcCalculator } from '../domain/imc-calculator';

/**
 * IMC = peso / altura²
 */
@Injectable()
export class StandardImcCalculator implements ImcCalculator {
  calculate(weightKg: number, heightM: number): number {
    if (weightKg <= 0 || heightM <= 0) {
      throw new RangeError('Peso e altura devem ser maiores que zero.');
    }
    return weightKg / (heightM * heightM);
  }
}
