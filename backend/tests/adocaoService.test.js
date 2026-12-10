const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const dbPath = require.resolve('../src/config/database');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: { pool: {}, withTransaction: async (callback) => callback({}) },
};

const adocaoRepository = require('../src/repositories/adocaoRepository');
const petRepository = require('../src/repositories/petRepository');
const ongRepository = require('../src/repositories/ongRepository');
const usuarioRepository = require('../src/repositories/usuarioRepository');
const adocaoService = require('../src/services/adocaoService');

const ONG = {
  id: 1,
  aceita_apartamento: false,
  exige_quintal: false,
  aceita_outros_animais: true,
  exige_renda_suficiente: false,
  horas_minimas_em_casa: null,
};
const TUTOR_OK = { id: 3, tipo_moradia: 'casa' };
const TUTOR_APTO = { id: 4, tipo_moradia: 'apartamento' };

function linhaAdocao(sobrescrever = {}) {
  return {
    id: 50,
    pet_id: 10,
    usuario_id: 3,
    status: 'pendente',
    mensagem: null,
    pet_nome: 'Mel',
    pet_especie: 'gato',
    pet_status: 'disponivel',
    pet_foto_id: 7,
    ong_id: 1,
    ong_nome: 'Patas',
    tutor_nome: 'Ana',
    tipo_moradia: 'casa',
    ...sobrescrever,
  };
}

let pets;
let adocoes;
let registro;

beforeEach(() => {
  pets = { 10: { id: 10, ong_id: 1, status: 'disponivel' } };
  adocoes = { 50: linhaAdocao() };
  registro = { criados: [], status: [], petStatus: [], recusados: [], excluidos: [] };

  petRepository.buscarPorId = async (id) => pets[id];
  petRepository.travarParaAtualizar = async (id) => pets[id];
  petRepository.atualizarStatus = async (id, status) => registro.petStatus.push([id, status]);
  ongRepository.buscarPorId = async () => ONG;
  usuarioRepository.buscarPorId = async (id) => ({ 3: TUTOR_OK, 4: TUTOR_APTO })[id];

  adocaoRepository.buscarPendente = async () => undefined;
  adocaoRepository.criar = async (dados) => {
    registro.criados.push(dados);
    return { id: 50 };
  };
  adocaoRepository.buscarPorId = async (id) => adocoes[id];
  adocaoRepository.travarPorId = async (id) => adocoes[id];
  adocaoRepository.atualizarStatus = async (id, status) => registro.status.push([id, status]);
  adocaoRepository.recusarPendentesDoPet = async (petId, exceto) => registro.recusados.push([petId, exceto]);
  adocaoRepository.excluir = async (id) => registro.excluidos.push(id);
  adocaoRepository.listar = async () => [linhaAdocao()];
});

describe('solicitar', () => {
  test('cria o pedido quando o tutor atende aos requisitos', async () => {
    const adocao = await adocaoService.solicitar(3, { pet_id: '10', mensagem: '  Tenho experiência. ' });
    assert.deepEqual(registro.criados, [{ pet_id: 10, usuario_id: 3, mensagem: 'Tenho experiência.' }]);
    assert.equal(adocao.status, 'pendente');
    assert.equal(adocao.pet.foto_url, '/api/pets/10/fotos/7');
    assert.equal('tutor' in adocao, false);
  });

  test('bloqueia no backend quem não atende aos requisitos', async () => {
    await assert.rejects(adocaoService.solicitar(4, { pet_id: 10 }), { status: 403 });
    assert.deepEqual(registro.criados, []);
  });

  test('não aceita pedido para pet adotado', async () => {
    pets[10].status = 'adotado';
    await assert.rejects(adocaoService.solicitar(3, { pet_id: 10 }), { status: 409 });
  });

  test('não duplica pedido pendente', async () => {
    adocaoRepository.buscarPendente = async () => ({ id: 50 });
    await assert.rejects(adocaoService.solicitar(3, { pet_id: 10 }), { status: 409 });
    assert.deepEqual(registro.criados, []);
  });

  test('converte a violação do índice único (corrida) em 409', async () => {
    adocaoRepository.criar = async () => {
      throw Object.assign(new Error('duplicate'), { code: '23505' });
    };
    await assert.rejects(adocaoService.solicitar(3, { pet_id: 10 }), { status: 409 });
  });

  test('valida pet e mensagem', async () => {
    await assert.rejects(adocaoService.solicitar(3, { pet_id: 'abc' }), { status: 404 });
    await assert.rejects(adocaoService.solicitar(3, { pet_id: 99 }), { status: 404 });
    await assert.rejects(adocaoService.solicitar(3, { pet_id: 10, mensagem: 'x'.repeat(501) }), {
      status: 400,
    });
  });
});

describe('decidir', () => {
  test('aprovar: pedido aprovado, pet adotado e os outros pedidos recusados', async () => {
    await adocaoService.decidir('50', 'aprovada', 1);
    assert.deepEqual(registro.status, [[50, 'aprovada']]);
    assert.deepEqual(registro.petStatus, [[10, 'adotado']]);
    assert.deepEqual(registro.recusados, [[10, 50]]);
  });

  test('recusar não mexe no pet', async () => {
    await adocaoService.decidir('50', 'recusada', 1);
    assert.deepEqual(registro.status, [[50, 'recusada']]);
    assert.deepEqual(registro.petStatus, []);
    assert.deepEqual(registro.recusados, []);
  });

  test('a resposta para a ONG traz o tutor e a verificação dos requisitos', async () => {
    const adocao = await adocaoService.decidir('50', 'recusada', 1);
    assert.equal(adocao.tutor.nome, 'Ana');
    assert.equal(adocao.verificacao.atende_todos, true);
  });

  test('só a ONG dona do pet decide', async () => {
    await assert.rejects(adocaoService.decidir('50', 'aprovada', 2), { status: 403 });
    assert.deepEqual(registro.status, []);
  });

  test('pedido já decidido não muda', async () => {
    adocoes[50].status = 'recusada';
    await assert.rejects(adocaoService.decidir('50', 'aprovada', 1), { status: 409 });
  });

  test('não aprova se o pet já foi adotado', async () => {
    pets[10].status = 'adotado';
    await assert.rejects(adocaoService.decidir('50', 'aprovada', 1), { status: 409 });
    assert.deepEqual(registro.status, []);
  });

  test('valida decisão e id', async () => {
    await assert.rejects(adocaoService.decidir('50', 'pendente', 1), { status: 400 });
    await assert.rejects(adocaoService.decidir('99', 'aprovada', 1), { status: 404 });
    await assert.rejects(adocaoService.decidir('x', 'aprovada', 1), { status: 404 });
  });
});

describe('listar', () => {
  test('tutor vê os próprios pedidos, sem dados de tutor', async () => {
    let filtrosRecebidos;
    adocaoRepository.listar = async (filtros) => {
      filtrosRecebidos = filtros;
      return [linhaAdocao()];
    };
    const lista = await adocaoService.listar({ tipo: 'usuario', perfilId: 3 }, { petId: '10' });
    assert.deepEqual(filtrosRecebidos, { petId: 10, usuarioId: 3 });
    assert.equal('tutor' in lista[0], false);
  });

  test('ONG vê os pedidos dos seus pets com a avaliação do tutor', async () => {
    let filtrosRecebidos;
    adocaoRepository.listar = async (filtros) => {
      filtrosRecebidos = filtros;
      return [linhaAdocao({ tipo_moradia: 'apartamento' })];
    };
    const lista = await adocaoService.listar({ tipo: 'ong', perfilId: 1 }, { status: 'pendente' });
    assert.deepEqual(filtrosRecebidos, { status: 'pendente', ongId: 1 });
    assert.equal(lista[0].verificacao.atende_todos, false);
  });

  test('rejeita filtros inválidos', async () => {
    await assert.rejects(adocaoService.listar({ tipo: 'usuario', perfilId: 3 }, { status: 'x' }), {
      status: 400,
    });
    await assert.rejects(adocaoService.listar({ tipo: 'usuario', perfilId: 3 }, { petId: 'x' }), {
      status: 400,
    });
  });
});

describe('cancelar', () => {
  test('tutor cancela o próprio pedido pendente', async () => {
    await adocaoService.cancelar('50', 3);
    assert.deepEqual(registro.excluidos, [50]);
  });

  test('não cancela pedido de outro tutor nem pedido já decidido', async () => {
    await assert.rejects(adocaoService.cancelar('50', 4), { status: 403 });
    adocoes[50].status = 'aprovada';
    await assert.rejects(adocaoService.cancelar('50', 3), { status: 409 });
    assert.deepEqual(registro.excluidos, []);
  });
});
