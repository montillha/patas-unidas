// Opções e conversões do perfil do tutor (preferências + descrição para avaliação). Os valores
// são os aceitos pelo backend; o formulário trabalha com strings e esta camada converte.
export const TIPOS_MORADIA = [
  { valor: 'casa', label: 'Casa' },
  { valor: 'apartamento', label: 'Apartamento' },
  { valor: 'outro', label: 'Outro' },
];

export const RESPOSTAS = [
  { valor: 'sim', label: 'Sim' },
  { valor: 'nao', label: 'Não' },
];

export const IDADE_MAX = 40;
export const HORAS_MAX = 24;

const RESPOSTA_PARA_BOOLEAN = { sim: true, nao: false };

function respostaDoBoolean(valor) {
  if (valor === true) return 'sim';
  if (valor === false) return 'nao';
  return '';
}

function numeroOuVazio(valor) {
  return valor === null || valor === undefined ? '' : String(valor);
}

function inteiroOuNull(valor) {
  return valor === '' || valor === undefined ? null : Number(valor);
}

// Perfil vindo da API -> valores iniciais do formulário.
export function perfilParaFormulario(perfil) {
  const preferencias = perfil.preferencias ?? {};
  return {
    nome: perfil.nome,
    telefone: perfil.telefone ?? '',
    cidade: perfil.cidade,
    estado: perfil.estado,
    tipo_moradia: perfil.tipo_moradia ?? '',
    tem_quintal: respostaDoBoolean(perfil.tem_quintal),
    tem_outros_animais: respostaDoBoolean(perfil.tem_outros_animais),
    renda_suficiente: respostaDoBoolean(perfil.renda_suficiente),
    horas_em_casa: numeroOuVazio(perfil.horas_em_casa),
    sobre: perfil.sobre ?? '',
    especies: preferencias.especies ?? [],
    portes: preferencias.portes ?? [],
    idade_min: numeroOuVazio(preferencias.idade_min),
    idade_max: numeroOuVazio(preferencias.idade_max),
    raca: preferencias.raca ?? '',
  };
}

// Valores do formulário -> corpo do PUT /usuarios/:id.
export function formularioParaPayload(dados) {
  return {
    nome: dados.nome,
    telefone: dados.telefone,
    cidade: dados.cidade,
    estado: dados.estado,
    tipo_moradia: dados.tipo_moradia || null,
    tem_quintal: RESPOSTA_PARA_BOOLEAN[dados.tem_quintal] ?? null,
    tem_outros_animais: RESPOSTA_PARA_BOOLEAN[dados.tem_outros_animais] ?? null,
    renda_suficiente: RESPOSTA_PARA_BOOLEAN[dados.renda_suficiente] ?? null,
    horas_em_casa: inteiroOuNull(dados.horas_em_casa),
    sobre: dados.sobre,
    preferencias: {
      especies: dados.especies,
      portes: dados.portes,
      idade_min: inteiroOuNull(dados.idade_min),
      idade_max: inteiroOuNull(dados.idade_max),
      raca: dados.raca,
    },
  };
}
