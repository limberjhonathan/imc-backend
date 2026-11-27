import { ImcClassification } from './imc-classification.enum';

export interface ImcResult {
  readonly weightKg: number;
  readonly heightM: number;
  readonly imc: number;
  readonly classification: ImcClassification;
}
