const { withTransaction } = require('../config/database');
const adocaoRepository = require('../repositories/adocaoRepository');
const petRepository = require('../repositories/petRepository');
const ongRepository = require('../repositories/ongRepository');
const requisitoService = require('./requisitoService');
const {
  ErroDeValidacao,
  ErroDeAutorizacao,
  ErroDeConflito,
  ErroNaoEncontrado,
} = require('../utils/errors');

const STATUS_ADOCAO = ['pendente', 'aprovada', 'recusada'];
const DECISOES = ['aprovada', 'recusada'];
const MENSAGEM_MAX = 500;
const CODIGO_UNICIDADE = '23505';

function validarId(valor, mensagem) {
  if (!/^\d+$/.test(String(valor))) throw new ErroNaoEncontrado(mensagem);
  return Number(valor);
}

function textoOpcional(valor) {
  return typeof valor === 'string' ? valor.trim() || null : null;
}

// Linha do banco -> formato da API. A ONG recebe também os dados do tutor e a avaliação dos
// requisitos; o tutor não precisa dos próprios dados de volta.
function montarAdocao(row, { paraOng = false, ong = null } = {}) {
  const adocao = {
    id: row.id,
    status: row.status,
    mensagem: row.mensagem,
    created_at: row.created_at,
    decidido_em: row.decidido_em,
    pet: {
      id: row.pet_id,
      nome: row.pet_nome,
      especie: row.pet_especie,
      status: row.pet_status,
      foto_url: row.pet_foto_id ? `/api/pets/${row.pet_id}/fotos/${row.pet_foto_id}` : null,
    },
    ong: { id: row.ong_id, nome: row.ong_nome },
  };
  if (!paraOng) return adocao;

  const tutor = {
    id: row.usuario_id,
    nome: row.tutor_nome,
    email: row.tutor_email,
    telefone: row.tutor_telefone,
    cidade: row.tutor_cidade,
    estado: row.tutor_estado,
    tipo_moradia: row.tipo_moradia,
    tem_quintal: row.tem_quintal,
    tem_outros_animais: row.tem_outros_animais,
    renda_suficiente: row.renda_suficiente,
    horas_em_casa: row.horas_em_casa,
    sobre: row.sobre,
  };
  return { ...adocao, tutor, verificacao: ong ? requisitoService.verificar(tutor, ong) : null };
}

// 5.3: o tutor pede a adoção. Só é aceito se o pet está disponível, se o tutor atende a todos os
// requisitos da ONG (5.2) e se ele ainda não tem um pedido pendente para esse pet.
async function solicitar(usuarioId, dados = {}) {
  if (!usuarioId) throw new ErroDeAutorizacao('Apenas tutores podem pedir adoção.');
  const petId = validarId(dados.pet_id, 'Pet não encontrado.');

  const mensagem = textoOpcional(dados.mensagem);
  if (mensagem && mensagem.length > MENSAGEM_MAX) {
    throw new ErroDeValidacao(`A mensagem deve ter no máximo ${MENSAGEM_MAX} caracteres.`);
  }

  const { pet, atende_todos: atendeTodos } = await requisitoService.verificarParaPet(petId, usuarioId);
  if (pet.status !== 'disponivel') throw new ErroDeConflito('Este pet já foi adotado.');
  if (!atendeTodos) {
    throw new ErroDeAutorizacao('Você não atende a todos os requisitos da ONG para este pet.');
  }
  if (await adocaoRepository.buscarPendente(pet.id, Number(usuarioId))) {
    throw new ErroDeConflito('Você já tem um pedido pendente para este pet.');
  }

  try {
    const { id } = await adocaoRepository.criar({ pet_id: pet.id, usuario_id: Number(usuarioId), mensagem });
    return montarAdocao(await adocaoRepository.buscarPorId(id));
  } catch (err) {
    // Dois cliques ao mesmo tempo: o índice único segura o segundo pedido.
    if (err.code === CODIGO_UNICIDADE) {
      throw new ErroDeConflito('Você já tem um pedido pendente para este pet.');
    }
    throw err;
  }
}

function normalizarFiltros({ petId, status } = {}) {
  const filtros = {};
  if (petId !== undefined && petId !== '') {
    if (!/^\d+$/.test(String(petId))) throw new ErroDeValidacao('pet_id inválido.');
    filtros.petId = Number(petId);
  }
  if (status !== undefined && status !== '') {
    if (!STATUS_ADOCAO.includes(status)) {
      throw new ErroDeValidacao('Status deve ser pendente, aprovada ou recusada.');
    }
    filtros.status = status;
  }
  return filtros;
}

// O tutor vê os próprios pedidos; a ONG vê os pedidos para os pets dela.
async function listar(conta, filtrosBrutos) {
  const filtros = normalizarFiltros(filtrosBrutos);

  if (conta?.tipo === 'usuario') {
    const rows = await adocaoRepository.listar({ ...filtros, usuarioId: Number(conta.perfilId) });
    return rows.map((row) => montarAdocao(row));
  }
  if (conta?.tipo === 'ong') {
    const ongId = Number(conta.perfilId);
    const [rows, ong] = await Promise.all([
      adocaoRepository.listar({ ...filtros, ongId }),
      ongRepository.buscarPorId(ongId),
    ]);
    return rows.map((row) => montarAdocao(row, { paraOng: true, ong }));
  }
  throw new ErroDeAutorizacao('Acesso não permitido para este tipo de conta.');
}

// A ONG dona do pet aprova ou recusa um pedido pendente. Ao aprovar, na mesma transação: o pet
// vira "adotado" (sai da listagem) e os outros pedidos pendentes dele são recusados.
async function decidir(adocaoId, status, ongId) {
  const id = validarId(adocaoId, 'Pedido de adoção não encontrado.');
  if (!DECISOES.includes(status)) {
    throw new ErroDeValidacao('A decisão deve ser aprovada ou recusada.');
  }

  await withTransaction(async (client) => {
    const adocao = await adocaoRepository.travarPorId(id, client);
    if (!adocao) throw new ErroNaoEncontrado('Pedido de adoção não encontrado.');
    if (!ongId || adocao.ong_id !== Number(ongId)) {
      throw new ErroDeAutorizacao('Você não tem permissão para decidir este pedido.');
    }
    if (adocao.status !== 'pendente') throw new ErroDeConflito('Este pedido já foi decidido.');

    if (status === 'recusada') {
      await adocaoRepository.atualizarStatus(id, 'recusada', client);
      return;
    }

    const pet = await petRepository.travarParaAtualizar(adocao.pet_id, client);
    if (!pet || pet.status !== 'disponivel') throw new ErroDeConflito('Este pet já foi adotado.');

    await adocaoRepository.atualizarStatus(id, 'aprovada', client);
    await petRepository.atualizarStatus(pet.id, 'adotado', client);
    await adocaoRepository.recusarPendentesDoPet(pet.id, id, client);
  });

  const atualizado = await adocaoRepository.buscarPorId(id);
  const ong = await ongRepository.buscarPorId(Number(ongId));
  return montarAdocao(atualizado, { paraOng: true, ong });
}

// O tutor pode desistir de um pedido enquanto ele ainda está pendente.
async function cancelar(adocaoId, usuarioId) {
  const id = validarId(adocaoId, 'Pedido de adoção não encontrado.');
  const adocao = await adocaoRepository.buscarPorId(id);
  if (!adocao) throw new ErroNaoEncontrado('Pedido de adoção não encontrado.');
  if (!usuarioId || adocao.usuario_id !== Number(usuarioId)) {
    throw new ErroDeAutorizacao('Você não tem permissão para cancelar este pedido.');
  }
  if (adocao.status !== 'pendente') {
    throw new ErroDeConflito('Só é possível cancelar pedidos pendentes.');
  }
  await adocaoRepository.excluir(id);
}

module.exports = { solicitar, listar, decidir, cancelar };
