const usuarioRepository = require('../repositories/usuarioRepository');
const contaRepository = require('../repositories/contaRepository');
const { withTransaction } = require('../config/database');
const { ESPECIES, PORTES } = require('../models/Pet');
const { validarEmail, validarSenha } = require('../utils/validadores');
const {
  ErroDeValidacao,
  ErroDeAutorizacao,
  ErroNaoEncontrado,
} = require('../utils/errors');

const TIPOS_MORADIA = ['casa', 'apartamento', 'outro'];
const IDADE_MAXIMA = 40;
const HORAS_MAXIMAS = 24;

function validarDadosBasicos({ nome, cidade, estado }) {
  if (!nome || nome.trim().length < 3) {
    throw new ErroDeValidacao('Nome deve ter ao menos 3 caracteres.');
  }
  if (!cidade || !cidade.trim()) throw new ErroDeValidacao('Cidade é obrigatória.');
  if (!estado || estado.trim().length !== 2) {
    throw new ErroDeValidacao('Estado deve ser a sigla com 2 letras.');
  }
}

function validarCampos(dados) {
  validarDadosBasicos(dados);
  validarEmail(dados.email);
  validarSenha(dados.senha);
}

function vazio(valor) {
  return valor === undefined || valor === null || valor === '';
}

function textoOpcional(valor) {
  return typeof valor === 'string' ? valor.trim() || null : null;
}

function booleanoOpcional(valor, campo) {
  if (vazio(valor)) return null;
  if (typeof valor !== 'boolean') throw new ErroDeValidacao(`${campo} deve ser sim ou não.`);
  return valor;
}

function inteiroOpcional(valor, maximo, campo) {
  if (vazio(valor)) return null;
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < 0 || numero > maximo) {
    throw new ErroDeValidacao(`${campo} deve ser um número inteiro de 0 a ${maximo}.`);
  }
  return numero;
}

function listaDeOpcoes(valor, permitidos, campo) {
  if (vazio(valor)) return [];
  if (!Array.isArray(valor) || !valor.every((item) => permitidos.includes(item))) {
    throw new ErroDeValidacao(`${campo} inválido.`);
  }
  return [...new Set(valor)];
}

function normalizarPreferencias(preferencias = {}) {
  const idadeMin = inteiroOpcional(preferencias.idade_min, IDADE_MAXIMA, 'Idade mínima');
  const idadeMax = inteiroOpcional(preferencias.idade_max, IDADE_MAXIMA, 'Idade máxima');
  if (idadeMin !== null && idadeMax !== null && idadeMin > idadeMax) {
    throw new ErroDeValidacao('Idade mínima não pode ser maior que a máxima.');
  }
  return {
    especies: listaDeOpcoes(preferencias.especies, ESPECIES, 'Espécie'),
    portes: listaDeOpcoes(preferencias.portes, PORTES, 'Porte'),
    idade_min: idadeMin,
    idade_max: idadeMax,
    raca: textoOpcional(preferencias.raca),
  };
}

function normalizarDescricao(dados) {
  if (!vazio(dados.tipo_moradia) && !TIPOS_MORADIA.includes(dados.tipo_moradia)) {
    throw new ErroDeValidacao('Tipo de moradia inválido.');
  }
  return {
    tipo_moradia: vazio(dados.tipo_moradia) ? null : dados.tipo_moradia,
    tem_quintal: booleanoOpcional(dados.tem_quintal, 'Quintal'),
    tem_outros_animais: booleanoOpcional(dados.tem_outros_animais, 'Outros animais'),
    renda_suficiente: booleanoOpcional(dados.renda_suficiente, 'Renda'),
    horas_em_casa: inteiroOpcional(dados.horas_em_casa, HORAS_MAXIMAS, 'Horas em casa'),
    sobre: textoOpcional(dados.sobre),
  };
}

function validarId(valor) {
  if (!/^\d+$/.test(String(valor))) throw new ErroNaoEncontrado('Usuário não encontrado.');
  return Number(valor);
}

async function buscarUsuarioPorId(id) {
  const usuario = await usuarioRepository.buscarPorId(validarId(id));
  if (!usuario) throw new ErroNaoEncontrado('Usuário não encontrado.');
  return usuario;
}

// E-mail e senha pertencem à conta e não mudam por aqui.
async function atualizarUsuario(id, dados = {}, usuarioId) {
  const usuario = await buscarUsuarioPorId(id);
  if (!usuarioId || usuario.id !== Number(usuarioId)) {
    throw new ErroDeAutorizacao('Você não tem permissão para alterar este perfil.');
  }

  validarDadosBasicos(dados);
  const campos = {
    nome: dados.nome.trim(),
    telefone: textoOpcional(dados.telefone),
    cidade: dados.cidade.trim(),
    estado: dados.estado.trim().toUpperCase(),
    ...normalizarDescricao(dados),
  };
  const preferencias = normalizarPreferencias(dados.preferencias);

  await withTransaction(async (client) => {
    await usuarioRepository.atualizar(usuario.id, campos, client);
    await usuarioRepository.salvarPreferencias(usuario.id, preferencias, client);
  });

  return buscarUsuarioPorId(usuario.id);
}

// Exclui a conta do tutor e, em cascata, preferências, favoritos e pedidos de adoção dele.
async function excluirUsuario(id, usuarioId) {
  const usuario = await buscarUsuarioPorId(id);
  if (!usuarioId || usuario.id !== Number(usuarioId)) {
    throw new ErroDeAutorizacao('Você não tem permissão para excluir este perfil.');
  }
  await contaRepository.excluir(usuario.conta_id);
}

module.exports = { validarCampos, buscarUsuarioPorId, atualizarUsuario, excluirUsuario };
