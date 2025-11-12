import React, { useState } from 'react';
import { generateText } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext'; // Novo
import RestrictedAccessMessage from './RestrictedAccessMessage'; // Novo

const QuickText: React.FC = () => {
  const { isLoggedIn, isApproved, isAdmin } = useAuth(); // Obtém o status de autenticação/aprovação

  // Se não estiver aprovado, não for admin e estiver logado, mostra a mensagem de acesso restrito
  if (isLoggedIn && !isApproved && !isAdmin) {
    return <RestrictedAccessMessage />;
  }

  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState<'gemini-2.5-flash-lite' | 'gemini-2.5-pro'>('gemini-2.5-flash-lite');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError('Por favor, insira um prompt.');
      return;
    }

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const textResponse = await generateText(model, prompt);
      setResponse(textResponse);
    } catch (err: any) {
      console.error('Erro ao gerar texto:', err);
      setError(`Falha ao gerar texto: ${err.message || 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6 md:p-8">
      <h2 className="card-title mb-6 text-center">Respostas Rápidas de Texto</h2>
      <p className="text-center text-cyber-text-secondary mb-8">
        Obtenha insights rápidos da IA ou respostas elaboradas com base no seu prompt. Escolha um modelo para velocidade ou profundidade.
      </p>

      <form onSubmit={handleGenerateText} className="space-y-6">
        <div>
          <label htmlFor="modelSelect" className="block text-cyber-text text-sm font-bold mb-2">
            Selecionar Modelo de IA:
          </label>
          <select
            id="modelSelect"
            className="input-neon bg-gray-800 appearance-none"
            value={model}
            onChange={(e) => setModel(e.target.value as 'gemini-2.5-flash-lite' | 'gemini-2.5-pro')}
            disabled={loading}
          >
            <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite (Respostas rápidas)</option>
            <option value="gemini-2.5-pro">Gemini 2.5 Pro (Tarefas complexas, raciocínio avançado)</option>
          </select>
          <p className="text-xs text-gray-400 mt-2">
            Flash Lite é otimizado para velocidade; Pro para raciocínio complexo.
          </p>
        </div>

        <div>
          <label htmlFor="textPrompt" className="block text-cyber-text text-sm font-bold mb-2">
            Seu Prompt:
          </label>
          <textarea
            id="textPrompt"
            className="textarea-neon"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              model === 'gemini-2.5-flash-lite'
                ? "Resuma as últimas notícias sobre IA."
                : "Explique o conceito de entrelaçamento quântico em termos simples."
            }
            rows={5}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="btn-neon w-full py-3 flex items-center justify-center space-x-2"
          disabled={loading || !prompt.trim()}
        >
          {loading && (
            <svg className="animate-spin h-5 w-5 text-cyber-bg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          <span>{loading ? 'Gerando...' : 'Obter Resposta'}</span>
        </button>
      </form>

      {error && (
        <div className="bg-red-900/20 text-red-400 p-4 rounded-lg mt-6 text-center border border-red-600 shadow-glow-sm">
          {error}
        </div>
      )}

      {response && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-cyber-primary text-glow mb-4 text-center">Resposta da IA:</h3>
          <div className="bg-gray-900 p-4 rounded-lg border border-cyber-primary/50 shadow-glow-md whitespace-pre-wrap">
            {response}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickText;