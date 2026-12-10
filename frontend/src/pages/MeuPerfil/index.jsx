import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PerfilTutorForm } from '../../components/usuarios/PerfilTutorForm';
import { Icon } from '../../components/common/Icon';
import { Loader } from '../../components/common/Loader';
import { ExcluirConta } from '../../components/common/ExcluirConta';
import { useAuth } from '../../hooks/useAuth';
import { usuarioService } from '../../services/usuarioService';
import '../CadastroUsuario/CadastroUsuario.css';

export default function MeuPerfil() {
  const { perfil, setPerfil } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  // 'default' = a página foi aberta direto (sem tela anterior dentro do app).
  function voltar() {
    if (location.key === 'default') navigate('/');
    else navigate(-1);
  }

  async function handleSubmit(dados) {
    setSalvando(true);
    setErro(null);
    try {
      const atualizado = await usuarioService.atualizar(perfil.id, dados);
      setPerfil({ ...perfil, ...atualizado });
      voltar();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="cadastro-usuario">
      <div className="cadastro-usuario__card">
        <div className="cadastro-usuario__header">
          <div className="cadastro-usuario__icon" aria-hidden="true">
            <Icon name="paw" size={24} />
          </div>
          <div>
            <h1 className="cadastro-usuario__title">Meu perfil</h1>
            <p className="cadastro-usuario__subtitle">Suas preferências e informações para adoção</p>
          </div>
        </div>

        {erro && <p className="cadastro-usuario__mensagem cadastro-usuario__mensagem--erro">{erro}</p>}

        {perfil ? (
          <>
            <PerfilTutorForm
              perfil={perfil}
              onSubmit={handleSubmit}
              onErro={setErro}
              onCancelar={voltar}
              carregando={salvando}
            />
            <ExcluirConta
              excluir={() => usuarioService.excluir(perfil.id)}
              consequencias="Seu perfil, suas preferências, seus favoritos e seus pedidos de adoção serão apagados."
            />
          </>
        ) : (
          <Loader texto="Carregando perfil..." />
        )}
      </div>
    </div>
  );
}
