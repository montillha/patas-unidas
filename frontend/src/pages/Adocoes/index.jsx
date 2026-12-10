import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { PedidoAdocaoCard } from '../../components/adocoes/PedidoAdocaoCard';
import { useAuth } from '../../hooks/useAuth';
import { adocaoService } from '../../services/adocaoService';
import '../Pets/Pets.css';
import './Adocoes.css';

// Pedidos de adoção (5.3). A mesma tela serve aos dois tipos de conta: o tutor acompanha os
// pedidos que fez; a ONG avalia e decide os pedidos para os pets dela.
export default function Adocoes() {
  const { conta } = useAuth();
  const ehOng = conta?.tipo === 'ong';
  const [searchParams, setSearchParams] = useSearchParams();
  const petId = searchParams.get('pet_id') ?? undefined;
  const status = searchParams.get('status') ?? '';

  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);
  const [processando, setProcessando] = useState(false);

  const carregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    return adocaoService
      .listar({ petId, status: status || undefined })
      .then(setPedidos)
      .catch(() => setErro('Não foi possível carregar os pedidos.'))
      .finally(() => setCarregando(false));
  }, [petId, status]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function trocarFiltro(chave, valor) {
    const novos = new URLSearchParams(searchParams);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    setSearchParams(novos);
  }

  async function executar(acao, mensagemErro) {
    setProcessando(true);
    setErroAcao(null);
    try {
      await acao();
      await carregar();
    } catch (err) {
      setErroAcao(err.response?.data?.erro || mensagemErro);
    } finally {
      setProcessando(false);
    }
  }

  function decidir(pedido, decisao) {
    const pergunta =
      decisao === 'aprovada'
        ? `Aprovar a adoção de ${pedido.pet.nome} por ${pedido.tutor.nome}? O pet sai da lista de disponíveis e os outros pedidos para ele serão recusados.`
        : `Recusar o pedido de ${pedido.tutor.nome} para ${pedido.pet.nome}?`;
    if (!window.confirm(pergunta)) return;
    executar(() => adocaoService.decidir(pedido.id, decisao), 'Não foi possível registrar a decisão.');
  }

  function cancelar(pedido) {
    if (!window.confirm(`Cancelar seu pedido de adoção de ${pedido.pet.nome}?`)) return;
    executar(() => adocaoService.cancelar(pedido.id), 'Não foi possível cancelar o pedido.');
  }

  const nomeDoPetFiltrado = petId && pedidos[0]?.pet.nome;

  return (
    <div className="pets">
      <div className="pets__cabecalho">
        <h1 className="pets__titulo">{ehOng ? 'Pedidos de adoção' : 'Meus pedidos de adoção'}</h1>
      </div>

      <div className="pets__filtros">
        <select
          className="pets__filtro"
          aria-label="Situação do pedido"
          value={status}
          onChange={(e) => trocarFiltro('status', e.target.value)}
        >
          <option value="">Todos os pedidos</option>
          <option value="pendente">Aguardando decisão</option>
          <option value="aprovada">Aprovados</option>
          <option value="recusada">Recusados</option>
        </select>
        {petId && (
          <button type="button" className="pets__limpar" onClick={() => trocarFiltro('pet_id', '')}>
            {nomeDoPetFiltrado ? `Só ${nomeDoPetFiltrado} ✕` : 'Mostrar todos os pets ✕'}
          </button>
        )}
      </div>

      {erroAcao && <p className="adocoes__erro" role="alert">{erroAcao}</p>}

      {carregando && <Loader texto="Carregando pedidos..." />}

      {!carregando && erro && <p className="pets__mensagem pets__mensagem--erro">{erro}</p>}

      {!carregando && !erro && pedidos.length === 0 && (
        <div className="pets__mensagem">
          <p>
            {ehOng
              ? 'Nenhum pedido de adoção por aqui.'
              : 'Você ainda não fez nenhum pedido de adoção.'}
          </p>
          {!ehOng && (
            <Link to="/pets">
              <Button variant="accent">Ver pets disponíveis</Button>
            </Link>
          )}
        </div>
      )}

      {!carregando && !erro && pedidos.length > 0 && (
        <div className="adocoes__lista">
          {pedidos.map((pedido) => (
            <PedidoAdocaoCard
              key={pedido.id}
              pedido={pedido}
              paraOng={ehOng}
              processando={processando}
              onDecidir={decidir}
              onCancelar={cancelar}
            />
          ))}
        </div>
      )}
    </div>
  );
}
