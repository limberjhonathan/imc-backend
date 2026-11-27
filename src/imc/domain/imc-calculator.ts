/**
 * Contrato para o cálculo do IMC.
 * Classe abstrata usada como token de injeção (DIP): quem consome
 * depende desta abstração, não de uma implementação concreta.
 */
export abstract class ImcCalculator {
  /**
   * @param weightKg peso em quilogramas
   * @param heightM altura em metros
   * @returns IMC em kg/m²
   */
  abstract calculate(weightKg: number, heightM: number): number;
}
