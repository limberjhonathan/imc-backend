import { Inject, Injectable } from '@nestjs/common';
import { ImcClassification } from '../domain/imc-classification.enum';
import { ImcClassifier } from '../domain/imc-classifier';
import { IMC_RANGES, ImcRange } from '../domain/imc-range';

/**
 * Classifica o IMC percorrendo uma tabela de faixas ordenadas.
 * As faixas vêm por injeção, então a regra pode mudar sem alterar a classe.
 */
@Injectable()
export class RangeImcClassifier implements ImcClassifier {
  private readonly ranges: readonly ImcRange[];

  constructor(@Inject(IMC_RANGES) ranges: readonly ImcRange[]) {
    if (ranges.length === 0) {
      throw new Error('É necessário informar ao menos uma faixa de IMC.');
    }
    this.ranges = [...ranges].sort((a, b) => a.upperBound - b.upperBound);
  }

  classify(imc: number): ImcClassification {
    const range = this.ranges.find((r) =>
      r.inclusive ? imc <= r.upperBound : imc < r.upperBound,
    );
    return (range ?? this.ranges[this.ranges.length - 1]).classification;
  }
}
