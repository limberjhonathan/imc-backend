import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/setup-app';

describe('POST /api/imc (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('retorna IMC e classificação', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/imc')
      .send({ peso: 70, altura: 1.75 })
      .expect(200);

    expect(res.body).toEqual({
      peso: 70,
      altura: 1.75,
      imc: 22.86,
      classificacao: 'Normal',
    });
  });

  it.each([
    [{ peso: 45, altura: 1.7 }, 'Magreza'],
    [{ peso: 80, altura: 1.7 }, 'Sobrepeso'],
    [{ peso: 110, altura: 1.7 }, 'Obesidade'],
  ])('classifica %p como %s', async (body, classificacao) => {
    const res = await request(app.getHttpServer()).post('/api/imc').send(body).expect(200);
    expect(res.body.classificacao).toBe(classificacao);
  });

  it('aceita números enviados como texto', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/imc')
      .send({ peso: '70', altura: '1.75' })
      .expect(200);
    expect(res.body.imc).toBe(22.86);
  });

  it.each([
    [{}],
    [{ peso: 70 }],
    [{ peso: 0, altura: 1.75 }],
    [{ peso: 70, altura: -1 }],
    [{ peso: 70, altura: 175 }],
    [{ peso: 'abc', altura: 1.75 }],
    [{ peso: 70, altura: 1.75, extra: true }],
  ])('retorna 400 para entrada inválida %p', async (body) => {
    const res = await request(app.getHttpServer()).post('/api/imc').send(body).expect(400);
    expect(res.body.message).toBeDefined();
  });
});
