const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const dbPath = require.resolve('../src/config/database');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: { pool: {}, withTransaction: async (callback) => callback({}) },
};

const usuarioRepository = require('../src/repositories/usuarioRepository');
const usuarioService = require('../src/services/usuarioService');

const usuarioExistente = { id: 3, nome: 'Ana', cidade: 'Recife', estado: 'PE' };
const dadosValidos = {
  nome: '  Ana Souza ',
  telefone: ' ',
  cidade: 'Olinda',
  estado: 'pe',
  tipo_moradia: 'casa',
  tem_quintal: true,
  tem_outros_animais: false,
  renda_suficiente: true,
  horas_em_casa: '6',
  sobre: '  Moro com a família. ',
  preferencias: {
    especies: ['gato', 'gato', 'cachorro'],
    portes: ['pequeno'],
    idade_min: '1',
    idade_max: 5,
    raca: ' SRD ',
  },
};

describe('usuarioService.atualizarUsuario', () => {
  let camposSalvos;
  let preferenciasSalvas;

  beforeEach(() => {
    camposSalvos = null;
    preferenciasSalvas = null;
    usuarioRepository.buscarPorId = async (id) => (id === 3 ? usuarioExistente : undefined);
    usuarioRepository.atualizar = async (id, campos) => {
      camposSalvos = { id, campos };
    };
    usuarioRepository.salvarPreferencias = async (id, prefs) => {
      preferenciasSalvas = { id, prefs };
    };
  });

  test('normaliza descrição e preferências e salva', async () => {
    await usuarioService.atualizarUsuario('3', dadosValidos, 3);
    assert.deepEqual(camposSalvos, {
      id: 3,
      campos: {
        nome: 'Ana Souza',
        telefone: null,
        cidade: 'Olinda',
        estado: 'PE',
        tipo_moradia: 'casa',
        tem_quintal: true,
        tem_outros_animais: false,
        renda_suficiente: true,
        horas_em_casa: 6,
        sobre: 'Moro com a família.',
      },
    });
    assert.deepEqual(preferenciasSalvas, {
      id: 3,
      prefs: {
        especies: ['gato', 'cachorro'],
        portes: ['pequeno'],
        idade_min: 1,
        idade_max: 5,
        raca: 'SRD',
      },
    });
  });

  test('campos opcionais vazios viram null e preferências vazias', async () => {
    await usuarioService.atualizarUsuario('3', { nome: 'Ana Souza', cidade: 'Olinda', estado: 'PE' }, 3);
    assert.equal(camposSalvos.campos.tipo_moradia, null);
    assert.equal(camposSalvos.campos.tem_quintal, null);
    assert.equal(camposSalvos.campos.horas_em_casa, null);
    assert.deepEqual(preferenciasSalvas.prefs, {
      especies: [],
      portes: [],
      idade_min: null,
      idade_max: null,
      raca: null,
    });
  });

  test('recusa quando o usuário logado não é o dono do perfil', async () => {
    await assert.rejects(usuarioService.atualizarUsuario('3', dadosValidos, 4), { status: 403 });
    assert.equal(camposSalvos, null);
    assert.equal(preferenciasSalvas, null);
  });

  test('retorna 404 para usuário inexistente ou id inválido', async () => {
    await assert.rejects(usuarioService.atualizarUsuario('99', dadosValidos, 99), { status: 404 });
    await assert.rejects(usuarioService.atualizarUsuario('abc', dadosValidos, 3), { status: 404 });
  });

  test('valida os dados básicos', async () => {
    await assert.rejects(usuarioService.atualizarUsuario('3', { ...dadosValidos, nome: 'ab' }, 3), { status: 400 });
    await assert.rejects(usuarioService.atualizarUsuario('3', { ...dadosValidos, estado: 'PER' }, 3), { status: 400 });
    assert.equal(camposSalvos, null);
  });

  test('valida a descrição do tutor', async () => {
    const invalidos = [
      { tipo_moradia: 'castelo' },
      { horas_em_casa: 25 },
      { horas_em_casa: 1.5 },
      { tem_quintal: 'sim' },
    ];
    for (const invalido of invalidos) {
      await assert.rejects(usuarioService.atualizarUsuario('3', { ...dadosValidos, ...invalido }, 3), {
        status: 400,
      });
    }
    assert.equal(camposSalvos, null);
  });

  test('valida as preferências', async () => {
    const invalidas = [
      { especies: ['coelho'] },
      { especies: 'gato' },
      { portes: ['gigante'] },
      { idade_min: 41 },
      { idade_min: -1 },
      { idade_min: 6, idade_max: 5 },
    ];
    for (const invalida of invalidas) {
      await assert.rejects(
        usuarioService.atualizarUsuario('3', {
          ...dadosValidos,
          preferencias: { ...dadosValidos.preferencias, ...invalida },
        }, 3),
        { status: 400 }
      );
    }
    assert.equal(preferenciasSalvas, null);
  });
});

describe('usuarioService.excluirUsuario', () => {
  const contaRepository = require('../src/repositories/contaRepository');
  let contasExcluidas;

  beforeEach(() => {
    contasExcluidas = [];
    usuarioRepository.buscarPorId = async (id) => (id === 3 ? { ...usuarioExistente, conta_id: 30 } : undefined);
    contaRepository.excluir = async (id) => contasExcluidas.push(id);
  });

  test('exclui a conta do próprio tutor (o resto sai em cascata no banco)', async () => {
    await usuarioService.excluirUsuario('3', 3);
    assert.deepEqual(contasExcluidas, [30]);
  });

  test('recusa excluir outro tutor', async () => {
    await assert.rejects(usuarioService.excluirUsuario('3', 4), { status: 403 });
    assert.deepEqual(contasExcluidas, []);
  });

  test('404 para usuário inexistente ou id inválido', async () => {
    await assert.rejects(usuarioService.excluirUsuario('99', 99), { status: 404 });
    await assert.rejects(usuarioService.excluirUsuario('abc', 3), { status: 404 });
  });
});
