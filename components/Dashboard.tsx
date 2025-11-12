import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Novo
import { isUserCurrentlyApproved } from '../services/authService'; // Import helper

const Dashboard: React.FC = () => {
  const { isLoggedIn, currentUser, isAdmin, isApproved } = useAuth(); // Agora `isApproved` é derivado

  const formatApprovalEndDate = (timestamp?: number) => {
    if (timestamp === Number.MAX_SAFE_INTEGER) {
      return 'Infinito';
    }
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Função para obter o nome de usuário abreviado do email
  const getAbbreviatedUserName = (email?: string) => {
    if (!email) return '';
    const atIndex = email.indexOf('@');
    return atIndex !== -1 ? email.substring(0, atIndex) : email;
  };

  return (
    <section className="dashboard p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl sm:text-4xl font-bold text-cyber-primary text-glow mb-2 text-center">
        Bem-vindo(a){isLoggedIn && currentUser ? `, ${getAbbreviatedUserName(currentUser.email)}` : ''}!
      </h1>
      {/* Email do usuário removido para uma apresentação mais abreviada */}
      {/* <p className="text-cyber-text-secondary text-lg mb-8 text-center">
        {isLoggedIn && currentUser ? currentUser.email : 'Faça login para acesso completo.'}
      </p> */}

      {!isLoggedIn && (
        <div className="text-center bg-gray-900/50 p-6 rounded-lg border border-cyber-primary/50 shadow-glow-sm mb-8">
          <p className="text-xl text-cyber-text mb-4">
            Você não está logado. Por favor, faça login ou registre-se para acessar os recursos de IA.
          </p>
          <Link to="/login" className="btn-neon px-8 py-3 text-lg">
            Login / Registrar
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        <div className="card text-center flex flex-col items-center">
          <div className="flex items-center justify-end w-full">
            <span className="bg-cyber-accent text-cyber-bg text-xs font-semibold px-2.5 py-0.5 rounded shadow-glow-sm">STATUS</span>
          </div>
          <h3 className="mt-4 text-xl font-semibold text-cyber-text">Status da Conta</h3>
          <p className="mt-1 text-cyber-primary font-bold text-lg">
            {isLoggedIn ? (isApproved ? (currentUser?.isAdmin ? 'Administrador' : 'Premium Ativo') : 'Pendente/Expirado') : 'Não Logado'}
          </p>
        </div>

        <div className="card text-center flex flex-col items-center">
          <div className="flex items-center justify-end w-full">
            <span className="bg-cyber-accent text-cyber-bg text-xs font-semibold px-2.5 py-0.5 rounded shadow-glow-sm">CRÉDITOS</span>
          </div>
          <h3 className="mt-4 text-xl font-semibold text-cyber-text">Créditos Restantes</h3>
          <p className="mt-1 text-cyber-primary font-bold text-lg">
            {isLoggedIn && currentUser?.isAdmin ? 'Infinitos' : (isLoggedIn && isApproved ? '999991' : 'N/A')}
          </p>
        </div>

        <div className="card text-center flex flex-col items-center">
          <div className="flex items-center justify-end w-full">
            <span className="bg-cyber-accent text-cyber-bg text-xs font-semibold px-2.5 py-0.5 rounded shadow-glow-sm">EXPIRA</span>
          </div>
          <h3 className="mt-4 text-xl font-semibold text-cyber-text">Expira em</h3>
          <p className="mt-1 text-cyber-primary font-bold text-lg">
            {isLoggedIn && (currentUser?.isAdmin || currentUser?.approvalEndDate === Number.MAX_SAFE_INTEGER)
              ? 'Nunca'
              : formatApprovalEndDate(currentUser?.approvalEndDate)}
          </p>
        </div>
      </div>

      {isLoggedIn && !isApproved && !isAdmin && ( // Apenas mostra para usuários não-admin, logados, mas não aprovados ou expirados
        <div className="text-center bg-red-900/30 p-6 rounded-lg border border-red-500/50 shadow-glow-sm my-8 z-10 relative">
          <p className="text-xl text-red-300 font-semibold mb-4">
            Sua conta está aguardando aprovação do administrador ou sua aprovação expirou.
          </p>
          <p className="text-lg text-red-400 mb-6">
            Para acesso imediato aos recursos premium, adquira seu plano agora:
          </p>
          <a
            href="https://www.ggcheckout.com/checkout/v2/cBLdVZOrvhlFTDU2ubvm"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-red-pulse px-8 py-3 font-extrabold rounded-full"
          >
            Adquirir Acesso
          </a>
        </div>
      )}

      {/* Nova seção para usuários logados e NÃO aprovados (exibe apenas o Chatbot) */}
      {isLoggedIn && !isApproved && !isAdmin && (
        <div className="text-center bg-cyber-primary/30 p-6 rounded-lg border border-cyber-primary/50 shadow-glow-sm my-8 z-10 relative">
          <h3 className="text-2xl text-cyber-text font-bold mb-4">
            Recurso Disponível: Chatbot IA
          </h3>
          <p className="text-lg text-cyber-text-secondary mb-6">
            Sua conta permite acesso ao Chatbot IA enquanto aguarda aprovação completa.
          </p>
          <Link
            to="/chatbot"
            className="btn-green-pulse px-8 py-3 font-extrabold rounded-full"
          >
            Acessar Chatbot IA
          </Link>
        </div>
      )}

      {isLoggedIn && isApproved && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            <div className="card flex flex-col items-center justify-center p-6 text-center">
              <h3 className="text-center text-2xl font-bold text-cyber-text">Texto Rápido</h3>
              <p className="text-center text-sm mt-2 text-gray-400">Obtenha respostas rápidas da IA</p>
              <div className="text-center mt-4">
                <Link to="/quick-text" className="btn-neon text-xl w-12 h-12 flex items-center justify-center rounded-full">→ </Link>
              </div>
            </div>

            <div className="card flex flex-col items-center justify-center p-6 text-center">
              <h3 className="text-center text-2xl font-bold text-cyber-text">Gerar Imagem</h3>
              <p className="text-center text-sm mt-2 text-gray-400">Crie imagens com IA</p>
              <div className="text-center mt-4">
                <Link to="/generate-image" className="btn-neon text-xl w-12 h-12 flex items-center justify-center rounded-full">→ </Link>
              </div>
            </div>

            <div className="card flex flex-col items-center justify-center p-6 text-center">
              <h3 className="text-center text-2xl font-bold text-cyber-text">Manutenção</h3>
              <p className="text-center text-sm mt-2 text-gray-400">Recursos de vídeo em manutenção</p>
              <div className="text-center mt-4">
                <button className="btn-outline text-xl w-12 h-12 flex items-center justify-center rounded-full cursor-not-allowed opacity-50" disabled>→ </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default Dashboard;