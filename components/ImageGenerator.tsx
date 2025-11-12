import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext'; // Novo
import RestrictedAccessMessage from './RestrictedAccessMessage'; // Novo

const ImageGenerator: React.FC = () => {
  const { isLoggedIn, isApproved, isAdmin } = useAuth(); // Obtém o status de autenticação/aprovação

  // Se não estiver aprovado, não for admin e estiver logado, mostra a mensagem de acesso restrito
  if (isLoggedIn && !isApproved && !isAdmin) {
    return <RestrictedAccessMessage />;
  }

  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '3:4' | '4:3' | '9:16' | '16:9'>('1:1');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError('Por favor, insira um prompt.');
      return;
    }

    setLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const images = await generateImage(prompt, 1, aspectRatio);
      setGeneratedImages(images);
    } catch (err: any) {
      console.error('Erro ao gerar imagem:', err);
      setError(`Falha ao gerar imagem: ${err.message || 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6 md:p-8">
      <h2 className="card-title mb-6 text-center">Gerar Imagens (Imagen 4.0)</h2>
      <p className="text-center text-cyber-text-secondary mb-8">
        Dê vida à sua imaginação! Descreva a imagem que você deseja criar.
      </p>

      <form onSubmit={handleGenerateImage} className="space-y-6">
        <div>
          <label htmlFor="prompt" className="block text-cyber-text text-sm font-bold mb-2">
            Descrição da Imagem:
          </label>
          <textarea
            id="prompt"
            className="textarea-neon"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Um mercado de rua cyberpunk à noite, movimentado com pessoas e letreiros de neon."
            rows={4}
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="aspectRatio" className="block text-cyber-text text-sm font-bold mb-2">
            Proporção da Tela:
          </label>
          <select
            id="aspectRatio"
            className="input-neon bg-gray-800 appearance-none"
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as '1:1' | '3:4' | '4:3' | '9:16' | '16:9')}
            disabled={loading}
          >
            <option value="1:1">1:1 (Quadrado)</option>
            <option value="4:3">4:3 (Paisagem)</option>
            <option value="3:4">3:4 (Retrato)</option>
            <option value="16:9">16:9 (Widescreen)</option>
            <option value="9:16">9:16 (Vertical)</option>
          </select>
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
          <span>{loading ? 'Gerando...' : 'Gerar Imagem'}</span>
        </button>
      </form>

      {error && (
        <div className="bg-red-900/20 text-red-400 p-4 rounded-lg mt-6 text-center border border-red-600 shadow-glow-sm">
          {error}
        </div>
      )}

      {generatedImages.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-cyber-primary text-glow mb-4 text-center">Imagem Gerada:</h3>
          <div className="grid grid-cols-1 gap-4">
            {generatedImages.map((src, index) => (
              <div key={index} className="bg-gray-900 rounded-lg overflow-hidden border border-cyber-primary/50 shadow-glow-md">
                <img src={src} alt={`Imagem Gerada ${index + 1}`} className="w-full h-auto object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGenerator;