const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const dbPath = require.resolve('../src/config/database');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: { pool: {}, withTransaction: async (callback) => callback({}) },
};

const petRepository = require('../src/repositories/petRepository');
const ongRepository = require('../src/repositories/ongRepository');
const usuarioRepository = require('../src/repositories/usuarioRepository');
const requisitoService = require('../src/services/requisitoService');

const ONG_SEM_REQUISITOS = {
  id: 1,
  aceita_apartamento: true,
  exige_quintal: false,
  aceita_outros_animais: true,
  exige_renda_suficiente: false,
  horas_minimas_em_casa: null,
};

const ONG_EXIGENTE = {
  id: 1,
  aceita_apartamento: false,
  exige_quintal: true,
  aceita_outros_animais: false,
  exige_renda_suficiente: true,
  horas_minimas_em_casa: 6,
};

const TUTOR_IDEAL = {
  id: 3,
  tipo_moradia: 'casa',
  tem_quintal: true,
  tem_outros_animais: false,
  renda_suficiente: true,
  horas_em_casa: 8,
};

function statusPorChave(resultado) {
  return Object.fromEntries(resultado.requisitos.map((r) => [r.chave, r.status]));
}

describe('verificar', () => {
  test('ONG sem requisitos: qualquer tutor atende, mesmo sem descrição', () => {
    const resultado = requisitoService.verificar({ id: 3 }, ONG_SEM_REQUISITOS);
    assert.deepEqual(resultado, { atende_todos: true, requisitos: [] });
  });

  test('tutor que atende tudo', () => {
    const resultado = requisitoService.verificar(TUTOR_IDEAL, ONG_EXIGENTE);
    assert.equal(resultado.atende_todos, true);
    assert.equal(resultado.requisitos.length, 5);
    assert.ok(resultado.requisitos.every((r) => r.status === 'atendido'));
  });

  test('aponta cada requisito não atendido', () => {
    const tutor = {
      tipo_moradia: 'apartamento',
      tem_quintal: false,
      tem_outros_animais: true,
      renda_suficiente: false,
      horas_em_casa: 5,
    };
    const resultado = requisitoService.verificar(tutor, ONG_EXIGENTE);
    assert.equal(resultado.atende_todos, false);
    assert.deepEqual(statusPorChave(resultado), {
      moradia: 'nao_atendido',
      quintal: 'nao_atendido',
      outros_animais: 'nao_atendido',
      renda: 'nao_atendido',
      horas_em_casa: 'nao_atendido',
    });
  });

  test('campo não preenchido conta como não informado e bloqueia', () => {
    const tutor = { ...TUTOR_IDEAL, tem_quintal: null, horas_em_casa: undefined };
    const resultado = requisitoService.verificar(tutor, ONG_EXIGENTE);
    assert.equal(resultado.atende_todos, false);
    assert.equal(statusPorChave(resultado).quintal, 'nao_informado');
    assert.equal(statusPorChave(resultado).horas_em_casa, 'nao_informado');
    assert.equal(statusPorChave(resultado).renda, 'atendido');
  });

  test('horas exatamente no mínimo atendem', () => {
    const ong = { ...ONG_SEM_REQUISITOS, horas_minimas_em_casa: 6 };
    assert.equal(requisitoService.verificar({ horas_em_casa: 6 }, ong).atende_todos, true);
    assert.equal(requisitoService.verificar({ horas_em_casa: 0 }, ong).atende_todos, false);
  });

  test('mínimo de 0 horas não é requisito', () => {
    const ong = { ...ONG_SEM_REQUISITOS, horas_minimas_em_casa: 0 };
    assert.deepEqual(requisitoService.listarRequisitos(ong), []);
  });

  test('"outro" tipo de moradia atende a restrição de apartamento', () => {
    const ong = { ...ONG_SEM_REQUISITOS, aceita_apartamento: false };
    assert.equal(requisitoService.verificar({ tipo_moradia: 'outro' }, ong).atende_todos, true);
  });
});

describe('listarRequisitos', () => {
  test('descreve só os requisitos ativos', () => {
    assert.deepEqual(requisitoService.listarRequisitos(ONG_EXIGENTE).map((r) => r.descricao), [
      'Não mora em apartamento',
      'Tem quintal',
      'Não tem outros animais',
      'Tem renda para manter o animal',
      'Fica pelo menos 6h por dia em casa',
    ]);
  });
});

describe('normalizarRequisitos', () => {
  test('campos ausentes mantêm o valor atual', () => {
    assert.deepEqual(requisitoService.normalizarRequisitos({}, ONG_EXIGENTE), {
      aceita_apartamento: false,
      exige_quintal: true,
      aceita_outros_animais: false,
      exige_renda_suficiente: true,
      horas_minimas_em_casa: 6,
    });
  });

  test('horas vazias viram null e string numérica vira número', () => {
    assert.equal(requisitoService.normalizarRequisitos({ horas_minimas_em_casa: '' }, ONG_EXIGENTE).horas_minimas_em_casa, null);
    assert.equal(requisitoService.normalizarRequisitos({ horas_minimas_em_casa: '4' }, {}).horas_minimas_em_casa, 4);
  });

  test('rejeita valores inválidos', () => {
    assert.throws(() => requisitoService.normalizarRequisitos({ exige_quintal: 'true' }, {}), { status: 400 });
    assert.throws(() => requisitoService.normalizarRequisitos({ horas_minimas_em_casa: 2.5 }, {}), { status: 400 });
    assert.throws(() => requisitoService.normalizarRequisitos({ horas_minimas_em_casa: -1 }, {}), { status: 400 });
  });
});

describe('verificarParaPet', () => {
  beforeEach(() => {
    petRepository.buscarPorId = async (id) => (id === 10 ? { id: 10, ong_id: 1, status: 'disponivel' } : undefined);
    ongRepository.buscarPorId = async () => ONG_EXIGENTE;
    usuarioRepository.buscarPorId = async (id) => (id === 3 ? TUTOR_IDEAL : undefined);
  });

  test('sem tutor, só lista os requisitos', async () => {
    const resultado = await requisitoService.verificarParaPet('10');
    assert.equal(resultado.avaliado, false);
    assert.equal(resultado.atende_todos, null);
    assert.equal(resultado.requisitos.length, 5);
    assert.equal('status' in resultado.requisitos[0], false);
  });

  test('com tutor, avalia cada requisito', async () => {
    const resultado = await requisitoService.verificarParaPet('10', 3);
    assert.equal(resultado.avaliado, true);
    assert.equal(resultado.atende_todos, true);
  });

  test('404 para pet inexistente ou id inválido', async () => {
    await assert.rejects(requisitoService.verificarParaPet('99', 3), { status: 404 });
    await assert.rejects(requisitoService.verificarParaPet('x', 3), { status: 404 });
  });
});
