import { ImcCalculator } from '../domain/imc-calculator';
import { ImcClassification } from '../domain/imc-classification.enum';
import { ImcClassifier } from '../domain/imc-classifier';
import { CalculateImcUseCase } from './calculate-imc.use-case';

describe('CalculateImcUseCase', () => {
  const calculator: jest.Mocked<ImcCalculator> = { calculate: jest.fn() };
  const classifier: jest.Mocked<ImcClassifier> = { classify: jest.fn() };
  const useCase = new CalculateImcUseCase(calculator, classifier);

  beforeEach(() => jest.resetAllMocks());

  it('delega o cálculo e a classificação para as abstrações', () => {
    calculator.calculate.mockReturnValue(22.857142);
    classifier.classify.mockReturnValue(ImcClassification.NORMAL);

    const result = useCase.execute(70, 1.75);

    expect(calculator.calculate).toHaveBeenCalledWith(70, 1.75);
    expect(classifier.classify).toHaveBeenCalledWith(22.86);
    expect(result).toEqual({
      weightKg: 70,
      heightM: 1.75,
      imc: 22.86,
      classification: ImcClassification.NORMAL,
    });
  });

  it('classifica o valor arredondado, coerente com o que é exibido', () => {
    calculator.calculate.mockReturnValue(24.904);
    classifier.classify.mockReturnValue(ImcClassification.NORMAL);

    useCase.execute(1, 1);

    expect(classifier.classify).toHaveBeenCalledWith(24.9);
  });
});
