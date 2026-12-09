import { STATUS_REQUISITO } from '../../utils/requisitosOng';
import './ListaRequisitos.css';

// Lista os requisitos da ONG (5.2). Se os itens tiverem `status` (tutor logado), mostra se cada
// um foi atendido; a avaliação vem pronta do backend.
export function ListaRequisitos({ requisitos, vazio = 'Esta ONG não exige requisitos específicos.' }) {
  if (!requisitos?.length) return <p className="lista-requisitos__vazio">{vazio}</p>;

  return (
    <ul className="lista-requisitos">
      {requisitos.map((requisito) => {
        const status = STATUS_REQUISITO[requisito.status];
        return (
          <li
            key={requisito.chave}
            className={`lista-requisitos__item${status ? ` lista-requisitos__item--${requisito.status}` : ''}`}
          >
            <span className="lista-requisitos__simbolo" aria-hidden="true">
              {status ? status.simbolo : '•'}
            </span>
            <span>
              {requisito.descricao}
              {status && <span className="lista-requisitos__status"> — {status.label}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
