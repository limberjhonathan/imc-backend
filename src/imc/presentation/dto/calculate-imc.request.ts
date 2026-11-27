import { Type } from 'class-transformer';
import { IsNumber, IsPositive, Max } from 'class-validator';

export class CalculateImcRequest {
  @Type(() => Number)
  @IsNumber({ allowNaN: false, allowInfinity: false }, { message: 'peso deve ser um número' })
  @IsPositive({ message: 'peso deve ser maior que zero' })
  @Max(700, { message: 'peso deve ser no máximo 700 kg' })
  peso: number;

  @Type(() => Number)
  @IsNumber({ allowNaN: false, allowInfinity: false }, { message: 'altura deve ser um número' })
  @IsPositive({ message: 'altura deve ser maior que zero' })
  @Max(3, { message: 'altura deve ser informada em metros (ex.: 1.75)' })
  altura: number;
}
