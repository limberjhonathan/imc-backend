import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CalculateImcUseCase } from '../application/calculate-imc.use-case';
import { CalculateImcRequest } from './dto/calculate-imc.request';
import { CalculateImcResponse } from './dto/calculate-imc.response';

@Controller('api/imc')
export class ImcController {
  constructor(private readonly calculateImc: CalculateImcUseCase) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  calculate(@Body() body: CalculateImcRequest): CalculateImcResponse {
    return CalculateImcResponse.from(this.calculateImc.execute(body.peso, body.altura));
  }
}
