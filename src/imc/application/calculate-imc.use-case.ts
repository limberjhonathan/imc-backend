import { Injectable } from '@nestjs/common';
import { ImcCalculator } from '../domain/imc-calculator';
import { ImcClassifier } from '../domain/imc-classifier';
import { ImcResult } from '../domain/imc-result';

/**
 * Caso de uso: calcular e classificar o IMC.
 * Só orquestra; cálculo e classificação ficam com as abstrações injetadas (SRP + DIP).
 */
@Injectable()
export class CalculateImcUseCase {
  private static readonly DECIMAL_PLACES = 2;

  constructor(
    private readonly calculator: ImcCalculator,
    private readonly classifier: ImcClassifier,
  ) {}

  execute(weightKg: number, heightM: number): ImcResult {
    const imc = this.round(this.calculator.calculate(weightKg, heightM));
    return {
      weightKg,
      heightM,
      imc,
      // Classifica o valor arredondado para que o número exibido
      // e a classificação sejam sempre coerentes.
      classification: this.classifier.classify(imc),
    };
  }

  private round(value: number): number {
    const factor = 10 ** CalculateImcUseCase.DECIMAL_PLACES;
    return Math.round(value * factor) / factor;
  }
}
