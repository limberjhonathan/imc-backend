import { ImcClassification } from '../domain/imc-classification.enum';
import { DEFAULT_IMC_RANGES } from '../domain/imc-range';
import { RangeImcClassifier } from './range-imc-classifier';

describe('RangeImcClassifier', () => {
  const classifier = new RangeImcClassifier(DEFAULT_IMC_RANGES);

  it.each([
    [10, ImcClassification.UNDERWEIGHT],
    [18.49, ImcClassification.UNDERWEIGHT],
    [18.5, ImcClassification.NORMAL],
    [22, ImcClassification.NORMAL],
    [24.9, ImcClassification.NORMAL],
    [24.91, ImcClassification.OVERWEIGHT],
    [27, ImcClassification.OVERWEIGHT],
    [30, ImcClassification.OVERWEIGHT],
    [30.01, ImcClassification.OBESITY],
    [45, ImcClassification.OBESITY],
  ])('IMC %p => %s', (imc, expected) => {
    expect(classifier.classify(imc)).toBe(expected);
  });

  it('aceita faixas fora de ordem', () => {
    const shuffled = [...DEFAULT_IMC_RANGES].reverse();
    expect(new RangeImcClassifier(shuffled).classify(20)).toBe(ImcClassification.NORMAL);
  });

  it('exige ao menos uma faixa', () => {
    expect(() => new RangeImcClassifier([])).toThrow();
  });
});
