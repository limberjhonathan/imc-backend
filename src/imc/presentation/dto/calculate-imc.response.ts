import { ImcClassification } from '../../domain/imc-classification.enum';
import { ImcResult } from '../../domain/imc-result';

export class CalculateImcResponse {
  readonly peso: number;
  readonly altura: number;
  readonly imc: number;
  readonly classificacao: ImcClassification;

  private constructor(result: ImcResult) {
    this.peso = result.weightKg;
    this.altura = result.heightM;
    this.imc = result.imc;
    this.classificacao = result.classification;
  }

  static from(result: ImcResult): CalculateImcResponse {
    return new CalculateImcResponse(result);
  }
}
