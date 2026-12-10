import { Link } from 'react-router-dom';
import { ListaRequisitos } from '../ongs/ListaRequisitos';
import './RequisitosPet.css';

// Resultado da verificação de requisitos (5.2) na página do pet. `children` recebe as ações de
// adoção, que dependem do resultado.
export function RequisitosPet({ verificacao, children }) {
  if (!verificacao) return null;
  const { avaliado, atende_todos: atendeTodos, requisitos } = verificacao;

  return (
    <section className="requisitos-pet" aria-labelledby="requisitos-pet-titulo">
      <h2 id="requisitos-pet-titulo" className="requisitos-pet__titulo">
        Requisitos da ONG para adoção
      </h2>

      <ListaRequisitos requisitos={requisitos} />

      {avaliado && requisitos.length > 0 && (
        <p
          className={`requisitos-pet__resumo requisitos-pet__resumo--${atendeTodos ? 'ok' : 'pendente'}`}
        >
          {atendeTodos ? (
            'Você atende a todos os requisitos desta ONG.'
          ) : (
            <>
              Você ainda não atende a todos os requisitos.{' '}
              <Link to="/perfil">Revise seu perfil</Link> se alguma informação estiver faltando ou
              desatualizada.
            </>
          )}
        </p>
      )}

      {!avaliado && requisitos.length > 0 && (
        <p className="requisitos-pet__resumo">
          <Link to="/entrar">Entre como tutor</Link> para verificar se você atende aos requisitos.
        </p>
      )}

      {children}
    </section>
  );
}
