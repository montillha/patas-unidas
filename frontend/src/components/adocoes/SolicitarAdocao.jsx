import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../common/Button';
import { adocaoSchema, MENSAGEM_MAX } from '../../schemas/adocaoSchema';
import { adocaoService } from '../../services/adocaoService';
import { formatarData } from '../../utils/adocaoLabels';
import './SolicitarAdocao.css';

// Pedido de adoção (5.3) na página do pet, para o tutor logado. O botão só libera quando o
// backend diz que o tutor atende aos requisitos; o próprio POST valida de novo.
export function SolicitarAdocao({ pet, atendeTodos }) {
  const [pedidos, setPedidos] = useState(null);
  const [erro, setErro] = useState(null);
  const [processando, setProcessando] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(adocaoSchema), defaultValues: { mensagem: '' } });

  const carregar = useCallback(() => {
    adocaoService
      .listar({ petId: pet.id })
      .then(setPedidos)
      .catch(() => setPedidos([]));
  }, [pet.id]);

  useEffect(carregar, [carregar]);

  if (pedidos === null) return null;

  const pendente = pedidos.find((pedido) => pedido.status === 'pendente');
  const recusado = pedidos.find((pedido) => pedido.status === 'recusada');

  async function solicitar({ mensagem }) {
    setProcessando(true);
    setErro(null);
    try {
      await adocaoService.solicitar({ pet_id: pet.id, mensagem });
      reset();
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível enviar o pedido.');
    } finally {
      setProcessando(false);
    }
  }

  async function cancelar() {
    if (!window.confirm('Cancelar seu pedido de adoção?')) return;
    setProcessando(true);
    setErro(null);
    try {
      await adocaoService.cancelar(pendente.id);
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível cancelar o pedido.');
    } finally {
      setProcessando(false);
    }
  }

  if (pendente) {
    return (
      <div className="solicitar-adocao">
        <p className="solicitar-adocao__status">
          Pedido enviado em {formatarData(pendente.created_at)}. Aguardando a resposta da ONG.
        </p>
        <div className="solicitar-adocao__acoes">
          <Link to="/adocoes">
            <Button variant="outline-primary">Ver meus pedidos</Button>
          </Link>
          <Button variant="outline" onClick={cancelar} disabled={processando}>
            Cancelar pedido
          </Button>
        </div>
        {erro && <p className="solicitar-adocao__erro">{erro}</p>}
      </div>
    );
  }

  return (
    <form className="solicitar-adocao" onSubmit={handleSubmit(solicitar)} noValidate>
      {recusado && (
        <p className="solicitar-adocao__aviso">
          Seu pedido anterior para {pet.nome} foi recusado. Você pode enviar um novo.
        </p>
      )}

      {atendeTodos && (
        <div className={`input-field${errors.mensagem ? ' input-field--error' : ''}`}>
          <label htmlFor="mensagem-adocao" className="input-field__label">
            Mensagem para a ONG (opcional)
          </label>
          <textarea
            id="mensagem-adocao"
            rows={3}
            maxLength={MENSAGEM_MAX}
            placeholder={`Por que você quer adotar ${pet.nome}?`}
            className="input-field__control solicitar-adocao__textarea"
            {...register('mensagem')}
          />
          {errors.mensagem && <p className="input-field__error">{errors.mensagem.message}</p>}
        </div>
      )}

      <Button type="submit" variant="accent" disabled={!atendeTodos || processando}>
        {processando ? 'Enviando...' : 'Solicitar adoção'}
      </Button>
      {erro && <p className="solicitar-adocao__erro">{erro}</p>}
    </form>
  );
}
