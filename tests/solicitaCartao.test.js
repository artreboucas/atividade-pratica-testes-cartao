// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'GRUPO 15';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Arthur Rebouças do Carmo',
  'Sheila Matias Barroso',
  'Carlos Rodrigo Ferreira da Silva',
  'Vitoria Cavalcante Souza'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

const { solicitarCartao } = require('../src/solicitaCartao');
const { consultarInadimplencia } = require('../src/consultaCliente');

// Substitui a consulta ao sistema externo por um Mock.
jest.mock('../src/consultaCliente');

describe('solicitarCartao()', () => {
  const nome = 'Maria Oliveira';
  const cpf = '123.456.789-00';

  beforeEach(() => {
    jest.resetAllMocks();
    // Por padrão, o cliente é adimplente.
    consultarInadimplencia.mockReturnValue(false);
  });

  describe('A. Validação da idade', () => {
    test('lança exceção para idade inferior a 18 anos', () => {
      expect(() => solicitarCartao(nome, 17, cpf, 3000)).toThrow(
        'Idade inválida'
      );
    });

    test('lança exceção para idade não inteira', () => {
      expect(() => solicitarCartao(nome, 20.5, cpf, 3000)).toThrow(
        'Idade inválida'
      );
    });

    test.each([17, 20.5])(
      'não consulta a inadimplência quando a idade é %p',
      (idade) => {
        expect(() => solicitarCartao(nome, idade, cpf, 3000)).toThrow(
          'Idade inválida'
        );
        expect(consultarInadimplencia).not.toHaveBeenCalled();
      }
    );

    test('prossegue para a análise com idade igual a 18 anos', () => {
      const resultado = solicitarCartao(nome, 18, cpf, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado.modalidade).toBe('Padrão');
    });
  });

  describe('B. Consulta de inadimplência', () => {
    test('nega a solicitação de um cliente inadimplente', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(nome, 30, cpf, 3000);

      expect(resultado).toEqual({
        nome,
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Cliente possui inadimplência'
      });
    });

    test('encaminha o CPF informado para a função de consulta', () => {
      solicitarCartao(nome, 30, cpf, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
    });

    test('nega o inadimplente mesmo com renda para o cartão Premium', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(nome, 30, cpf, 10000);

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe('Cliente possui inadimplência');
    });
  });

  describe('C. Análise da renda', () => {
    test('reprova cliente adimplente com renda inferior a R$ 1.500', () => {
      const resultado = solicitarCartao(nome, 30, cpf, 1499.99);

      expect(resultado).toEqual({
        nome,
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Renda insuficiente'
      });
    });

    test.each([
      ['Padrão', 1500, 1500],
      ['Padrão', 4999.99, 1500],
      ['Premium', 5000, 10000],
      ['Premium', 8000, 10000]
    ])(
      'aprova a modalidade %s com renda de %p',
      (modalidade, renda, limite) => {
        const resultado = solicitarCartao(nome, 30, cpf, renda);

        expect(resultado).toEqual({
          nome,
          modalidade,
          limite,
          motivo: 'Solicitação aprovada'
        });
      }
    );
  });

  describe('D. Retorno da função', () => {
    test('retorna os campos nome, modalidade, limite e motivo', () => {
      const resultado = solicitarCartao(nome, 30, cpf, 3000);

      expect(Object.keys(resultado)).toEqual([
        'nome',
        'modalidade',
        'limite',
        'motivo'
      ]);
    });

    // Cobre os quatro retornos possíveis da função.
    test.each([
      ['inadimplente', true, 3000],
      ['Premium', false, 6000],
      ['Padrão', false, 3000],
      ['renda insuficiente', false, 1000]
    ])(
      'remove os espaços das pontas do nome (%s)',
      (_cenario, inadimplente, renda) => {
        consultarInadimplencia.mockReturnValue(inadimplente);

        const resultado = solicitarCartao(`   ${nome}   `, 30, cpf, renda);

        expect(resultado.nome).toBe(nome);
      }
    );
  });
});
