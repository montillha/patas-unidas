import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { PetGrade } from '../../components/pets/PetGrade';
import { CombinaComVoce } from '../../components/pets/CombinaComVoce';
import { useAuth } from '../../hooks/useAuth';
import { petService } from '../../services/petService';
import { localizacaoService } from '../../services/localizacaoService';
import { FILTROS_VAZIOS, filtrosParaParams, filtrosPetSchema } from '../../schemas/filtrosPetSchema';
import { ESPECIES, PORTES } from '../../utils/petLabels';
import './Pets.css';

const ESPERA_DIGITACAO_MS = 300;

export default function Pets() {
  const { conta } = useAuth();
  const [pets, setPets] = useState([]);
  const [estados, setEstados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const {
    register,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(filtrosPetSchema),
    mode: 'onChange',
    defaultValues: FILTROS_VAZIOS,
  });

  const filtros = watch();
  const chaveFiltros = JSON.stringify(filtros);
  const algumFiltro = Object.keys(filtrosParaParams(filtros)).length > 0;

  useEffect(() => {
    localizacaoService.listarEstados().then(setEstados).catch(() => setEstados([]));
  }, []);

  // A filtragem é feita no backend (GET /api/pets). Espera a digitação parar e ignora filtros
  // inválidos (a mensagem de erro já aparece no campo).
  useEffect(() => {
    const atuais = JSON.parse(chaveFiltros);
    if (!filtrosPetSchema.safeParse(atuais).success) return undefined;

    let cancelado = false;
    const espera = setTimeout(() => {
      setCarregando(true);
      setErro(null);
      petService
        .listar(filtrosParaParams(atuais))
        .then((lista) => !cancelado && setPets(lista))
        .catch(() => !cancelado && setErro('Não foi possível carregar os pets.'))
        .finally(() => !cancelado && setCarregando(false));
    }, ESPERA_DIGITACAO_MS);

    return () => {
      cancelado = true;
      clearTimeout(espera);
    };
  }, [chaveFiltros]);

  const errosFiltro = Object.values(errors).map((e) => e.message);

  return (
    <div className="pets">
      <div className="pets__cabecalho">
        <h1 className="pets__titulo">Pets disponíveis para adoção</h1>
        {conta?.tipo === 'ong' && (
          <Link to="/pets/cadastro">
            <Button variant="accent">+ Cadastrar pet</Button>
          </Link>
        )}
      </div>

      {conta?.tipo === 'usuario' && <CombinaComVoce />}

      <form className="pets__filtros" onSubmit={(e) => e.preventDefault()} noValidate>
        <select className="pets__filtro" aria-label="Estado" {...register('estado')}>
          <option value="">Todos os estados</option>
          {estados.map((estado) => (
            <option key={estado.sigla} value={estado.sigla}>
              {estado.sigla}
            </option>
          ))}
        </select>
        <input
          className="pets__filtro"
          type="text"
          aria-label="Cidade"
          placeholder="Cidade"
          {...register('cidade')}
        />
        <select className="pets__filtro" aria-label="Espécie" {...register('especie')}>
          <option value="">Cães e gatos</option>
          {ESPECIES.map((especie) => (
            <option key={especie.valor} value={especie.valor}>
              {especie.label}
            </option>
          ))}
        </select>
        <select className="pets__filtro" aria-label="Porte" {...register('porte')}>
          <option value="">Qualquer porte</option>
          {PORTES.map((porte) => (
            <option key={porte.valor} value={porte.valor}>
              {porte.label}
            </option>
          ))}
        </select>
        <input
          className="pets__filtro pets__filtro--idade"
          type="number"
          min="0"
          max="40"
          inputMode="numeric"
          aria-label="Idade mínima (anos)"
          placeholder="Idade mín."
          {...register('idade_min')}
        />
        <input
          className="pets__filtro pets__filtro--idade"
          type="number"
          min="0"
          max="40"
          inputMode="numeric"
          aria-label="Idade máxima (anos)"
          placeholder="Idade máx."
          {...register('idade_max')}
        />
        {algumFiltro && (
          <button type="button" className="pets__limpar" onClick={() => reset(FILTROS_VAZIOS)}>
            Limpar filtros
          </button>
        )}
        {errosFiltro.length > 0 && (
          <p className="pets__erro-filtro" role="alert">
            {errosFiltro[0]}
          </p>
        )}
      </form>

      {carregando && <Loader texto="Carregando pets..." />}

      {!carregando && erro && <p className="pets__mensagem pets__mensagem--erro">{erro}</p>}

      {!carregando && !erro && pets.length === 0 && (
        <p className="pets__mensagem">
          {algumFiltro
            ? 'Nenhum pet encontrado com esses filtros.'
            : 'Nenhum pet disponível para adoção no momento.'}
        </p>
      )}

      {!carregando && !erro && pets.length > 0 && <PetGrade pets={pets} />}
    </div>
  );
}
