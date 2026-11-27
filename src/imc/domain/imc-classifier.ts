import { ImcClassification } from './imc-classification.enum';

/**
 * Contrato para classificar um valor de IMC.
 */
export abstract class ImcClassifier {
  abstract classify(imc: number): ImcClassification;
}
