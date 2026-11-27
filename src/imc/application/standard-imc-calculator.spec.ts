import { StandardImcCalculator } from './standard-imc-calculator';

describe('StandardImcCalculator', () => {
  const calculator = new StandardImcCalculator();

  it('calcula peso / altura²', () => {
    expect(calculator.calculate(70, 1.75)).toBeCloseTo(22.857, 3);
    expect(calculator.calculate(100, 2)).toBe(25);
  });

  it.each([
    [0, 1.7],
    [70, 0],
    [-10, 1.7],
  ])('rejeita valores não positivos (peso=%p, altura=%p)', (peso, altura) => {
    expect(() => calculator.calculate(peso, altura)).toThrow(RangeError);
  });
});
