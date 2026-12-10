// Requisitos da ONG (5.2) no formulário de edição. Na tela, cada caixa marcada é uma restrição
// ("não aceita apartamento"); na API, alguns campos são "aceita_*". Esta camada converte.
export const HORAS_MAX = 24;

export const RESTRICOES = [
  { campo: 'recusa_apartamento', label: 'Não aceita tutor que mora em apartamento' },
  { campo: 'exige_quintal', label: 'Exige que o tutor tenha quintal' },
  { campo: 'recusa_outros_animais', label: 'Não aceita tutor que já tem outros animais' },
  { campo: 'exige_renda_suficiente', label: 'Exige renda suficiente para manter o animal' },
];

// ONG vinda da API -> valores iniciais da seção de requisitos.
export function requisitosParaFormulario(ong = {}) {
  return {
    recusa_apartamento: ong.aceita_apartamento === false,
    exige_quintal: ong.exige_quintal === true,
    recusa_outros_animais: ong.aceita_outros_animais === false,
    exige_renda_suficiente: ong.exige_renda_suficiente === true,
    horas_minimas_em_casa:
      ong.horas_minimas_em_casa === null || ong.horas_minimas_em_casa === undefined
        ? ''
        : String(ong.horas_minimas_em_casa),
  };
}

// Valores do formulário -> campos de requisitos do PUT /ongs/:id.
export function formularioParaRequisitos(dados) {
  const horas = (dados.horas_minimas_em_casa ?? '').trim();
  return {
    aceita_apartamento: !dados.recusa_apartamento,
    exige_quintal: Boolean(dados.exige_quintal),
    aceita_outros_animais: !dados.recusa_outros_animais,
    exige_renda_suficiente: Boolean(dados.exige_renda_suficiente),
    horas_minimas_em_casa: horas === '' ? null : Number(horas),
  };
}

// Formulário completo de edição da ONG -> corpo do PUT /ongs/:id.
export function edicaoOngParaPayload(dados) {
  const {
    recusa_apartamento,
    exige_quintal,
    recusa_outros_animais,
    exige_renda_suficiente,
    horas_minimas_em_casa,
    ...perfil
  } = dados;
  return {
    ...perfil,
    ...formularioParaRequisitos({
      recusa_apartamento,
      exige_quintal,
      recusa_outros_animais,
      exige_renda_suficiente,
      horas_minimas_em_casa,
    }),
  };
}

// Ícone/rótulo do resultado da verificação (o status vem pronto do backend).
export const STATUS_REQUISITO = {
  atendido: { simbolo: '✓', label: 'Atendido' },
  nao_atendido: { simbolo: '✗', label: 'Não atendido' },
  nao_informado: { simbolo: '?', label: 'Complete seu perfil' },
};
