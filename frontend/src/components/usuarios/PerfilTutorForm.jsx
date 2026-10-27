import { forwardRef, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { perfilTutorSchema } from '../../schemas/perfilTutorSchema';
import { localizacaoService } from '../../services/localizacaoService';
import { ESPECIES, PORTES } from '../../utils/petLabels';
import {
  TIPOS_MORADIA,
  RESPOSTAS,
  formularioParaPayload,
  perfilParaFormulario,
} from '../../utils/perfilTutor';
import './PerfilTutorForm.css';

// forwardRef é necessário: o register() do react-hook-form entrega o `ref` por spread.
const SelectSimNao = forwardRef(function SelectSimNao({ label, error, ...rest }, ref) {
  return (
    <Select label={label} error={error} ref={ref} {...rest}>
      <option value="">Não informado</option>
      {RESPOSTAS.map((resposta) => (
        <option key={resposta.valor} value={resposta.valor}>
          {resposta.label}
        </option>
      ))}
    </Select>
  );
});

function GrupoDeOpcoes({ legenda, opcoes, erro, registro }) {
  return (
    <fieldset className="perfil-tutor-form__grupo">
      <legend className="input-field__label">{legenda}</legend>
      <div className="perfil-tutor-form__opcoes">
        {opcoes.map((opcao) => (
          <label key={opcao.valor} className="perfil-tutor-form__opcao">
            <input type="checkbox" value={opcao.valor} {...registro} />
            <span>{opcao.label}</span>
          </label>
        ))}
      </div>
      {erro && <p className="input-field__error">{erro}</p>}
    </fieldset>
  );
}

// Recebe o perfil do tutor (formato da API) e entrega `onSubmit(payload)` já no formato do PUT.
export function PerfilTutorForm({ perfil, onSubmit, onErro, onCancelar, carregando }) {
  const [estados, setEstados] = useState([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(perfilTutorSchema),
    defaultValues: perfilParaFormulario(perfil),
  });

  useEffect(() => {
    localizacaoService.listarEstados().then(setEstados).catch(() => setEstados([]));
  }, []);

  async function enviar(dados) {
    try {
      await onSubmit(formularioParaPayload(dados));
    } catch (err) {
      onErro?.(err.response?.data?.erro || 'Não foi possível salvar o perfil.');
    }
  }

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate>
      <section className="perfil-tutor-form__secao">
        <h2 className="perfil-tutor-form__titulo">Seus dados</h2>
        <Input label="Nome" error={errors.nome?.message} {...register('nome')} />
        <Input label="Telefone" error={errors.telefone?.message} {...register('telefone')} />
        <div className="perfil-tutor-form__row">
          <Input label="Cidade" error={errors.cidade?.message} {...register('cidade')} />
          <Select label="Estado" error={errors.estado?.message} {...register('estado')}>
            <option value="">Selecione...</option>
            {estados.map((estado) => (
              <option key={estado.sigla} value={estado.sigla}>
                {estado.sigla} — {estado.nome}
              </option>
            ))}
          </Select>
        </div>
      </section>

      <section className="perfil-tutor-form__secao">
        <h2 className="perfil-tutor-form__titulo">O que você procura</h2>
        <p className="perfil-tutor-form__ajuda">
          Deixe em branco o que não faz diferença para você.
        </p>
        <GrupoDeOpcoes
          legenda="Espécie"
          opcoes={ESPECIES}
          erro={errors.especies?.message}
          registro={register('especies')}
        />
        <GrupoDeOpcoes
          legenda="Porte"
          opcoes={PORTES}
          erro={errors.portes?.message}
          registro={register('portes')}
        />
        <div className="perfil-tutor-form__row">
          <Input
            label="Idade mínima (anos)"
            type="number"
            min="0"
            max="40"
            inputMode="numeric"
            error={errors.idade_min?.message}
            {...register('idade_min')}
          />
          <Input
            label="Idade máxima (anos)"
            type="number"
            min="0"
            max="40"
            inputMode="numeric"
            error={errors.idade_max?.message}
            {...register('idade_max')}
          />
        </div>
        <Input label="Raça" placeholder="SRD" error={errors.raca?.message} {...register('raca')} />
      </section>

      <section className="perfil-tutor-form__secao">
        <h2 className="perfil-tutor-form__titulo">Sobre você e sua casa</h2>
        <p className="perfil-tutor-form__ajuda">
          As ONGs usam essas informações para avaliar se a adoção é adequada ao bem-estar do animal.
        </p>
        <div className="perfil-tutor-form__row">
          <Select label="Tipo de moradia" error={errors.tipo_moradia?.message} {...register('tipo_moradia')}>
            <option value="">Não informado</option>
            {TIPOS_MORADIA.map((tipo) => (
              <option key={tipo.valor} value={tipo.valor}>
                {tipo.label}
              </option>
            ))}
          </Select>
          <Input
            label="Horas por dia em casa"
            type="number"
            min="0"
            max="24"
            inputMode="numeric"
            error={errors.horas_em_casa?.message}
            {...register('horas_em_casa')}
          />
        </div>
        <div className="perfil-tutor-form__row">
          <SelectSimNao label="Tem quintal?" error={errors.tem_quintal?.message} {...register('tem_quintal')} />
          <SelectSimNao
            label="Tem outros animais?"
            error={errors.tem_outros_animais?.message}
            {...register('tem_outros_animais')}
          />
        </div>
        <SelectSimNao
          label="Tem renda para manter o animal?"
          error={errors.renda_suficiente?.message}
          {...register('renda_suficiente')}
        />

        <div className={`input-field${errors.sobre ? ' input-field--error' : ''}`}>
          <label htmlFor="sobre" className="input-field__label">
            Conte um pouco sobre você
          </label>
          <textarea
            id="sobre"
            rows={4}
            placeholder="Rotina, quem mora com você, experiência com animais..."
            className="input-field__control perfil-tutor-form__textarea"
            {...register('sobre')}
          />
          {errors.sobre && <p className="input-field__error">{errors.sobre.message}</p>}
        </div>
      </section>

      <div className="perfil-tutor-form__actions">
        <Button type="submit" variant="accent" disabled={carregando}>
          {carregando ? 'Salvando...' : 'Salvar perfil'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
