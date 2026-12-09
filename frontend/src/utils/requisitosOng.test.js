import { describe, expect, test } from 'vitest';
import {
  edicaoOngParaPayload,
  formularioParaRequisitos,
  requisitosParaFormulario,
} from './requisitosOng';

const ongExigente = {
  aceita_apartamento: false,
  exige_quintal: true,
  aceita_outros_animais: false,
  exige_renda_suficiente: true,
  horas_minimas_em_casa: 0,
};

describe('requisitosParaFormulario', () => {
  test('inverte os campos "aceita_*" em restrições marcadas', () => {
    expect(requisitosParaFormulario(ongExigente)).toEqual({
      recusa_apartamento: true,
      exige_quintal: true,
      recusa_outros_animais: true,
      exige_renda_suficiente: true,
      horas_minimas_em_casa: '0',
    });
  });

  test('ONG sem requisitos (ou antiga) vira tudo desmarcado', () => {
    expect(requisitosParaFormulario({})).toEqual({
      recusa_apartamento: false,
      exige_quintal: false,
      recusa_outros_animais: false,
      exige_renda_suficiente: false,
      horas_minimas_em_casa: '',
    });
  });
});

describe('formularioParaRequisitos', () => {
  test('é o inverso de requisitosParaFormulario', () => {
    expect(formularioParaRequisitos(requisitosParaFormulario(ongExigente))).toEqual(ongExigente);
  });

  test('horas vazias viram null', () => {
    expect(formularioParaRequisitos(requisitosParaFormulario({})).horas_minimas_em_casa).toBeNull();
  });
});

describe('edicaoOngParaPayload', () => {
  test('mantém os dados do perfil e troca as restrições pelos campos da API', () => {
    const payload = edicaoOngParaPayload({
      nome: 'Patas',
      cidade: 'Recife',
      ...requisitosParaFormulario(ongExigente),
    });
    expect(payload).toEqual({ nome: 'Patas', cidade: 'Recife', ...ongExigente });
    expect('recusa_apartamento' in payload).toBe(false);
  });
});
