import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const AuthForm: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!email.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos.');
      setLoading(false);
      return;
    }

    let errorMessage: string | null = null;
    if (isRegister) {
      errorMessage = await register(email, password);
    } else {
      errorMessage = await login(email, password);
    }

    if (errorMessage) {
      setError(errorMessage);
    } else {
      navigate('/dashboard'); // Redireciona para o painel após login/registro bem-sucedido
    }
    setLoading(false);
  };

  return (
    <div className="card p-6 md:p-8 max-w-md mx-auto mt-10">
      <h2 className="card-title mb-6 text-center">{isRegister ? 'Registrar' : 'Login'}</h2>
      <p className="text-center text-cyber-text-secondary mb-8">
        {isRegister ? 'Crie sua conta para acessar os recursos de IA.' : 'Faça login na sua conta.'}
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-cyber-text text-sm font-bold mb-2">
            Email:
          </label>
          <input
            type="email"
            id="email"
            className="input-neon"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            disabled={loading}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-cyber-text text-sm font-bold mb-2">
            Senha:
          </label>
          <input
            type="password"
            id="password"
            className="input-neon"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            disabled={loading}
            required
          />
        </div>

        <button
          type="submit"
          className="btn-neon w-full py-3 flex items-center justify-center space-x-2"
          disabled={loading}
        >
          {loading && (
            <svg className="animate-spin h-5 w-5 text-cyber-bg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          <span>{isRegister ? 'Registrar' : 'Login'}</span>
        </button>
      </form>

      {error && (
        <div className="bg-red-900/20 text-red-400 p-4 rounded-lg mt-6 text-center border border-red-600 shadow-glow-sm">
          {error}
        </div>
      )}

      <p className="mt-6 text-center text-cyber-text-secondary">
        {isRegister ? 'Já tem uma conta?' : 'Não tem uma conta?'}
        <button
          type="button"
          onClick={() => setIsRegister(!isRegister)}
          className="text-cyber-primary hover:underline ml-2"
        >
          {isRegister ? 'Fazer Login' : 'Registrar-se'}
        </button>
      </p>
      {/* Credenciais do administrador removidas para segurança */}
    </div>
  );
};

export default AuthForm;