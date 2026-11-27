import { ImcClassification } from './imc-classification.enum';

/**
 * Uma faixa de classificação do IMC.
 * O limite superior é inclusivo quando `inclusive` é true.
 */
export interface ImcRange {
  readonly classification: ImcClassification;
  readonly upperBound: number;
  readonly inclusive: boolean;
}

/**
 * Faixas definidas no enunciado:
 *  - Magreza:   IMC < 18,5
 *  - Normal:    18,5 <= IMC <= 24,9
 *  - Sobrepeso: 24,9 < IMC <= 30
 *  - Obesidade: IMC > 30
 *
 * Para mudar ou acrescentar faixas, basta editar esta lista;
 * o classificador não muda (OCP).
 */
export const DEFAULT_IMC_RANGES: readonly ImcRange[] = [
  { classification: ImcClassification.UNDERWEIGHT, upperBound: 18.5, inclusive: false },
  { classification: ImcClassification.NORMAL, upperBound: 24.9, inclusive: true },
  { classification: ImcClassification.OVERWEIGHT, upperBound: 30, inclusive: true },
  { classification: ImcClassification.OBESITY, upperBound: Number.POSITIVE_INFINITY, inclusive: true },
];

export const IMC_RANGES = Symbol('IMC_RANGES');
