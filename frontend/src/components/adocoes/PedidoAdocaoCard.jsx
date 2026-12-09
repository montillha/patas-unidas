import { Link } from 'react-router-dom';
import { Button } from '../common/Button';
import { Icon } from '../common/Icon';
import { ListaRequisitos } from '../ongs/ListaRequisitos';
import { STATUS_ADOCAO, formatarData, resumoDoTutor } from '../../utils/adocaoLabels';
import './PedidoAdocaoCard.css';

// Um pedido de adoção. Para a ONG (`paraOng`) mostra o tutor, a descrição dele e os requisitos
// avaliados, com os botões de decisão; para o tutor mostra a ONG e a opção de cancelar.
export function PedidoAdocaoCard({ pedido, paraOng, processando, onDecidir, onCancelar }) {
  const pendente = pedido.status === 'pendente';

  return (
    <article className={`pedido-card pedido-card--${pedido.status}`}>
      <header className="pedido-card__cabecalho">
        <Link to={`/pets/${pedido.pet.id}`} className="pedido-card__pet">
          <span className="pedido-card__foto">
            {pedido.pet.foto_url ? (
              <img src={pedido.pet.foto_url} alt="" />
            ) : (
              <Icon name={pedido.pet.especie === 'gato' ? 'cat' : 'dog'} size={28} />
            )}
          </span>
          <span>
            <strong className="pedido-card__nome">{pedido.pet.nome}</strong>
            <span className="pedido-card__data">Pedido em {formatarData(pedido.created_at)}</span>
          </span>
        </Link>
        <span className={`pedido-card__status pedido-card__status--${pedido.status}`}>
          {STATUS_ADOCAO[pedido.status]}
        </span>
      </header>

      {paraOng ? (
        <div className="pedido-card__corpo">
          <div>
            <h3 className="pedido-card__subtitulo">{pedido.tutor.nome}</h3>
            <p className="pedido-card__contato">
              <a href={`mailto:${pedido.tutor.email}`}>{pedido.tutor.email}</a>
              {pedido.tutor.telefone && ` · ${pedido.tutor.telefone}`}
              {` · ${pedido.tutor.cidade}, ${pedido.tutor.estado}`}
            </p>
            <ul className="pedido-card__resumo">
              {resumoDoTutor(pedido.tutor).map((linha) => (
                <li key={linha}>{linha}</li>
              ))}
            </ul>
            {pedido.tutor.sobre && <p className="pedido-card__texto">“{pedido.tutor.sobre}”</p>}
          </div>
          {pedido.verificacao?.requisitos.length > 0 && (
            <div>
              <h3 className="pedido-card__subtitulo">Requisitos da ONG</h3>
              <ListaRequisitos requisitos={pedido.verificacao.requisitos} />
            </div>
          )}
        </div>
      ) : (
        <p className="pedido-card__contato">
          ONG: <Link to={`/ongs/${pedido.ong.id}`}>{pedido.ong.nome}</Link>
          {pedido.decidido_em && ` · respondido em ${formatarData(pedido.decidido_em)}`}
        </p>
      )}

      {pedido.mensagem && (
        <p className="pedido-card__texto">
          <strong>Mensagem do tutor:</strong> {pedido.mensagem}
        </p>
      )}

      {pendente && paraOng && (
        <div className="pedido-card__acoes">
          <Button variant="accent" disabled={processando} onClick={() => onDecidir(pedido, 'aprovada')}>
            Aprovar adoção
          </Button>
          <Button variant="outline" disabled={processando} onClick={() => onDecidir(pedido, 'recusada')}>
            Recusar
          </Button>
        </div>
      )}

      {pendente && !paraOng && (
        <div className="pedido-card__acoes">
          <Button variant="outline" disabled={processando} onClick={() => onCancelar(pedido)}>
            Cancelar pedido
          </Button>
        </div>
      )}
    </article>
  );
}
