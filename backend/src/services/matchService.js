const usuarioRepository = require('../repositories/usuarioRepository');
const petRepository = require('../repositories/petRepository');
const { montarPet } = require('./petService');
const { ErroDeAutorizacao, ErroNaoEncontrado } = require('../utils/errors');

const LIMITE_SUGESTOES = 8;

function normalizarTexto(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();
}

function informado(valor) {
  return valor !== null && valor !== undefined;
}

// Preferências vazias (3.2) = o tutor não restringiu nada, então não há "match" a calcular.
function temPreferencias(preferencias = {}) {
  return Boolean(
    preferencias.especies?.length ||
      preferencias.portes?.length ||
      informado(preferencias.idade_min) ||
      informado(preferencias.idade_max) ||
      preferencias.raca
  );
}

// Um pet combina quando atende a todos os campos que o tutor preencheu. Campo vazio = qualquer.
function combinaComPreferencias(pet, preferencias = {}) {
  const { especies = [], portes = [], idade_min, idade_max, raca } = preferencias;
  if (especies.length && !especies.includes(pet.especie)) return false;
  if (portes.length && !portes.includes(pet.porte)) return false;
  if (informado(idade_min) && pet.idade_anos < idade_min) return false;
  if (informado(idade_max) && pet.idade_anos > idade_max) return false;
  if (raca && !(pet.raca && normalizarTexto(pet.raca).includes(normalizarTexto(raca)))) return false;
  return true;
}

// Pets disponíveis que combinam com o tutor, os do mesmo estado primeiro.
async function sugerirPets(usuarioId) {
  if (!usuarioId) throw new ErroDeAutorizacao('Apenas tutores recebem sugestões.');
  const usuario = await usuarioRepository.buscarPorId(Number(usuarioId));
  if (!usuario) throw new ErroNaoEncontrado('Usuário não encontrado.');

  if (!temPreferencias(usuario.preferencias)) {
    return { tem_preferencias: false, pets: [] };
  }

  const disponiveis = await petRepository.listar({ status: 'disponivel' });
  const pets = disponiveis
    .filter((pet) => combinaComPreferencias(pet, usuario.preferencias))
    .map((pet, ordem) => ({ pet, ordem, mesmoEstado: pet.estado === usuario.estado }))
    .sort((a, b) => Number(b.mesmoEstado) - Number(a.mesmoEstado) || a.ordem - b.ordem)
    .slice(0, LIMITE_SUGESTOES)
    .map(({ pet }) => montarPet(pet));

  return { tem_preferencias: true, pets };
}

module.exports = { temPreferencias, combinaComPreferencias, sugerirPets };
