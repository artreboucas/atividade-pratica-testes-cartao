// Importa a função responsável por consultar a inadimplência do cliente.
const { consultarInadimplencia } = require('./consultaCliente');

// Declara a função responsável por analisar a solicitação do cartão.
// Recebe nome completo, idade, CPF e renda mensal.
function solicitarCartao(nome, idade, cpf, renda) {
  // Verifica se a idade é um número inteiro e se o solicitante
  // possui pelo menos 18 anos.
  if (!Number.isInteger(idade) || idade < 18) {
    throw new Error('Idade inválida');
  }

  // Consulta o sistema externo para verificar se o cliente
  // possui registros de inadimplência.
  const inadimplente = consultarInadimplencia(cpf);

  // Se o cliente possuir inadimplência, a solicitação não será aprovada.
  if (inadimplente) {
    return {
      nome: nome.trim(),
      modalidade: 'Não aprovado',
      limite: 0,
      motivo: 'Cliente possui inadimplência'
    };
  }

  // Verifica se a renda permite a concessão do cartão premium.
  if (renda >= 5000) {
    return {
      nome: nome.trim(),
      modalidade: 'Premium',
      limite: 10000,
      motivo: 'Solicitação aprovada'
    };
  }

  // Verifica se a renda permite a concessão do cartão padrão.
  if (renda >= 1500) {
    return {
      nome: nome.trim(),
      modalidade: 'Padrão',
      limite: 1500,
      motivo: 'Solicitação aprovada'
    };
  }

  // Caso a renda seja inferior ao mínimo exigido,
  // a solicitação não será aprovada.
  return {
    nome: nome.trim(),
    modalidade: 'Não aprovado',
    limite: 0,
    motivo: 'Renda insuficiente'
  };
}

// Exporta a função para utilização em outros arquivos,
// especialmente nos testes automatizados.
module.exports = { solicitarCartao };
