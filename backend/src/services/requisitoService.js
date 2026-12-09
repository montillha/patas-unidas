const petRepository = require('../repositories/petRepository');
const ongRepository = require('../repositories/ongRepository');
const usuarioRepository = require('../repositories/usuarioRepository');
const { ErroDeValidacao, ErroNaoEncontrado } = require('../utils/errors');

const HORAS_MAXIMAS = 24;

// Resultado de cada requisito para um tutor. "nao_informado" = o tutor ainda não preencheu o
// campo correspondente da descrição (3.3); conta como não atendido até ele completar o perfil.
const ATENDIDO = 'atendido';
const NAO_ATENDIDO = 'nao_atendido';
const NAO_INFORMADO = 'nao_informado';

function avaliar(valorDoTutor, atende) {
  if (valorDoTutor === null || valorDoTutor === undefined) return NAO_INFORMADO;
  return atende(valorDoTutor) ? ATENDIDO : NAO_ATENDIDO;
}

// Cada regra só vale se a ONG a ativou. `avaliar` compara com a descrição do tutor.
const REGRAS = [
  {
    chave: 'moradia',
    ativa: (ong) => ong.aceita_apartamento === false,
    descricao: () => 'Não mora em apartamento',
    avaliar: (tutor) => avaliar(tutor.tipo_moradia, (tipo) => tipo !== 'apartamento'),
  },
  {
    chave: 'quintal',
    ativa: (ong) => ong.exige_quintal === true,
    descricao: () => 'Tem quintal',
    avaliar: (tutor) => avaliar(tutor.tem_quintal, (tem) => tem === true),
  },
  {
    chave: 'outros_animais',
    ativa: (ong) => ong.aceita_outros_animais === false,
    descricao: () => 'Não tem outros animais',
    avaliar: (tutor) => avaliar(tutor.tem_outros_animais, (tem) => tem === false),
  },
  {
    chave: 'renda',
    ativa: (ong) => ong.exige_renda_suficiente === true,
    descricao: () => 'Tem renda para manter o animal',
    avaliar: (tutor) => avaliar(tutor.renda_suficiente, (tem) => tem === true),
  },
  {
    chave: 'horas_em_casa',
    ativa: (ong) => Number(ong.horas_minimas_em_casa) > 0,
    descricao: (ong) => `Fica pelo menos ${ong.horas_minimas_em_casa}h por dia em casa`,
    avaliar: (tutor, ong) => avaliar(tutor.horas_em_casa, (horas) => horas >= ong.horas_minimas_em_casa),
  },
];

// Lista pública dos requisitos que a ONG exige (sem avaliar ninguém).
function listarRequisitos(ong) {
  return REGRAS.filter((regra) => regra.ativa(ong)).map((regra) => ({
    chave: regra.chave,
    descricao: regra.descricao(ong),
  }));
}

// Compara a descrição do tutor (3.3) com os requisitos da ONG (5.2).
function verificar(tutor, ong) {
  const requisitos = REGRAS.filter((regra) => regra.ativa(ong)).map((regra) => ({
    chave: regra.chave,
    descricao: regra.descricao(ong),
    status: regra.avaliar(tutor, ong),
  }));
  return {
    atende_todos: requisitos.every((requisito) => requisito.status === ATENDIDO),
    requisitos,
  };
}

function booleano(valor, atual, campo) {
  if (valor === undefined) return atual;
  if (typeof valor !== 'boolean') throw new ErroDeValidacao(`${campo} deve ser sim ou não.`);
  return valor;
}

// Normaliza os requisitos enviados na edição da ONG. Campo ausente mantém o valor atual.
function normalizarRequisitos(dados = {}, atuais = {}) {
  let horas = atuais.horas_minimas_em_casa ?? null;
  if (dados.horas_minimas_em_casa !== undefined) {
    const valor = dados.horas_minimas_em_casa;
    if (valor === null || valor === '') {
      horas = null;
    } else {
      horas = Number(valor);
      if (!Number.isInteger(horas) || horas < 0 || horas > HORAS_MAXIMAS) {
        throw new ErroDeValidacao(`Horas mínimas em casa deve ser um número inteiro de 0 a ${HORAS_MAXIMAS}.`);
      }
    }
  }

  return {
    aceita_apartamento: booleano(dados.aceita_apartamento, atuais.aceita_apartamento ?? true, 'Aceita apartamento'),
    exige_quintal: booleano(dados.exige_quintal, atuais.exige_quintal ?? false, 'Exige quintal'),
    aceita_outros_animais: booleano(
      dados.aceita_outros_animais,
      atuais.aceita_outros_animais ?? true,
      'Aceita outros animais'
    ),
    exige_renda_suficiente: booleano(
      dados.exige_renda_suficiente,
      atuais.exige_renda_suficiente ?? false,
      'Exige renda suficiente'
    ),
    horas_minimas_em_casa: horas,
  };
}

function validarPetId(valor) {
  if (!/^\d+$/.test(String(valor))) throw new ErroNaoEncontrado('Pet não encontrado.');
  return Number(valor);
}

// Carrega pet + ONG e, se `usuarioId` vier, também avalia o tutor. Usado na página do pet e na
// solicitação de adoção.
async function verificarParaPet(petId, usuarioId) {
  const pet = await petRepository.buscarPorId(validarPetId(petId));
  if (!pet) throw new ErroNaoEncontrado('Pet não encontrado.');
  const ong = await ongRepository.buscarPorId(pet.ong_id);
  if (!ong) throw new ErroNaoEncontrado('ONG não encontrada.');

  if (!usuarioId) {
    return { pet, avaliado: false, atende_todos: null, requisitos: listarRequisitos(ong) };
  }

  const tutor = await usuarioRepository.buscarPorId(Number(usuarioId));
  if (!tutor) throw new ErroNaoEncontrado('Usuário não encontrado.');
  return { pet, avaliado: true, ...verificar(tutor, ong) };
}

module.exports = {
  ATENDIDO,
  NAO_ATENDIDO,
  NAO_INFORMADO,
  listarRequisitos,
  verificar,
  normalizarRequisitos,
  verificarParaPet,
};
