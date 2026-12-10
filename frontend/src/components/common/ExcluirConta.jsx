import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';
import { useAuth } from '../../hooks/useAuth';
import './ExcluirConta.css';

// "Zona de perigo" das telas de perfil. `excluir` chama o DELETE do perfil; `consequencias`
// explica o que some junto (a cascata de verdade acontece no banco).
export function ExcluirConta({ excluir, consequencias }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState(null);

  async function confirmarExclusao() {
    if (!window.confirm(`Excluir sua conta? ${consequencias} Essa ação não pode ser desfeita.`)) return;
    setExcluindo(true);
    setErro(null);
    try {
      await excluir();
      await logout().catch(() => {});
      navigate('/', { replace: true });
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível excluir a conta.');
      setExcluindo(false);
    }
  }

  return (
    <section className="excluir-conta">
      <h2 className="excluir-conta__titulo">Excluir conta</h2>
      <p className="excluir-conta__texto">{consequencias}</p>
      <Button variant="outline" onClick={confirmarExclusao} disabled={excluindo}>
        {excluindo ? 'Excluindo...' : 'Excluir minha conta'}
      </Button>
      {erro && <p className="excluir-conta__erro">{erro}</p>}
    </section>
  );
}
