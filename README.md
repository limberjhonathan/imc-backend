# IMC: Desenvolvimento Web + API

Projeto web com uma API em **NestJS** que calcula o IMC no backend.

## Integrantes

- Limber Jhonathan Mamani Zarate
- Vinicius Franco dos Santos Moreira

```
IMC = Peso / Altura²
```

| IMC (kg/m²)      | Classificação |
| ---------------- | ------------- |
| menor que 18,5   | Magreza       |
| 18,5 a 24,9      | Normal        |
| 24,9 a 30        | Sobrepeso     |
| maior que 30     | Obesidade     |

## Como rodar

```bash
npm install
npm run start
```

Abra http://localhost:3000 para usar a página web.

## Frontend

Página em HTML, CSS e JavaScript puros (pasta `public/`), servida pelo próprio NestJS. Ela não calcula nada: envia peso e altura para a API e mostra a resposta.

- Medidor visual com a posição do IMC nas faixas e destaque da linha correspondente na tabela
- Cores por classificação e mensagem explicando o resultado
- Aceita vírgula ou ponto como separador decimal (`1,75` ou `1.75`)
- Validação por campo, ao sair do campo e ao enviar; os erros de validação da API aparecem no campo certo
- Estado de carregamento no botão, tempo limite da requisição e mensagens de falha de conexão
- Acessibilidade: labels, `aria-invalid`, `aria-live`, foco visível e respeito a `prefers-reduced-motion`
- Tema claro e escuro automáticos (`prefers-color-scheme`) e layout responsivo

## API

`POST /api/imc`

Requisição:

```json
{ "peso": 70, "altura": 1.75 }
```

Resposta `200`:

```json
{ "peso": 70, "altura": 1.75, "imc": 22.86, "classificacao": "Normal" }
```

Entrada inválida (campo faltando, valor não numérico, zero ou negativo, altura em centímetros, campo extra) retorna `400` com as mensagens de validação.

```bash
curl -X POST http://localhost:3000/api/imc \
  -H "Content-Type: application/json" \
  -d '{"peso":70,"altura":1.75}'
```

## Arquitetura

```
src/
├── main.ts                  # bootstrap + arquivos estáticos (public/)
├── setup-app.ts             # ValidationPipe global (reaproveitado nos testes e2e)
├── app.module.ts
└── imc/
    ├── domain/              # regras e contratos, sem depender de framework
    │   ├── imc-calculator.ts        # abstração do cálculo
    │   ├── imc-classifier.ts        # abstração da classificação
    │   ├── imc-range.ts             # faixas de classificação (dados)
    │   ├── imc-classification.enum.ts
    │   └── imc-result.ts
    ├── application/         # implementações e caso de uso
    │   ├── standard-imc-calculator.ts
    │   ├── range-imc-classifier.ts
    │   └── calculate-imc.use-case.ts
    ├── presentation/        # HTTP: controller e DTOs
    │   ├── imc.controller.ts
    │   └── dto/
    └── imc.module.ts        # liga as abstrações às implementações
public/                      # frontend (HTML, CSS, JS)
test/                        # testes e2e
```

### SOLID

- **S (responsabilidade única):** o cálculo, a classificação, a orquestração (caso de uso), o transporte HTTP (controller) e a validação e o formato de entrada e saída (DTOs) ficam cada um na sua classe.
- **O (aberto/fechado):** as faixas do IMC são uma tabela injetada (`IMC_RANGES`). Para mudar ou acrescentar uma faixa, edita-se só a tabela; o `RangeImcClassifier` não muda.
- **L (substituição de Liskov):** qualquer implementação de `ImcCalculator` ou `ImcClassifier` pode substituir a atual sem quebrar o caso de uso. Os testes usam mocks exatamente assim.
- **I (segregação de interfaces):** contratos pequenos e específicos, um método cada (`calculate`, `classify`).
- **D (inversão de dependência):** o caso de uso depende das abstrações (`ImcCalculator`, `ImcClassifier`), e o `ImcModule` decide qual implementação concreta é injetada.

## Testes

```bash
npm test          # unitários + e2e
npm run test:cov  # com cobertura
```
