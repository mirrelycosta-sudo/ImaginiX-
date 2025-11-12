import React, { useState, useRef } from 'react';
import { editImage } from '../services/geminiService';
import { UploadedFile } from '../types';
import { useAuth } from '../contexts/AuthContext'; // Novo
import RestrictedAccessMessage from './RestrictedAccessMessage'; // Novo

const ImageEditor: React.FC = () => {
  const { isLoggedIn, isApproved, isAdmin } = useAuth(); // Obtém o status de autenticação/aprovação

  // Se não estiver aprovado, não for admin e estiver logado, mostra a mensagem de acesso restrito
  if (isLoggedIn && !isApproved && !isAdmin) {
    return <RestrictedAccessMessage />;
  }

  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [prompt, setPrompt] = useState('');
  const [editedImages, setEditedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Por favor, carregue um arquivo de imagem (ex: JPEG, PNG).');
        setUploadedFile(null);
        return;
      }
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = (reader.result as string).split(',')[1];
        setUploadedFile({
          file: file,
          previewUrl: URL.createObjectURL(file),
          base64Data: base64Data,
          mimeType: file.type,
        });
        setEditedImages([]); // Clear previous edits
      };
      reader.readAsDataURL(file);
    } else {
      setUploadedFile(null);
    }
  };

  const handleEditImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile) {
      setError('Por favor, carregue uma imagem primeiro.');
      return;
    }
    if (!prompt.trim()) {
      setError('Por favor, insira uma instrução de edição.');
      return;
    }

    setLoading(true);
    setError(null);
    setEditedImages([]);

    try {
      const images = await editImage(
        prompt,
        uploadedFile.base64Data,
        uploadedFile.mimeType,
      );
      setEditedImages(images);
    } catch (err: any) {
      console.error('Erro ao editar imagem:', err);
      setError(`Falha ao editar imagem: ${err.message || 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6 md:p-8">
      <h2 className="card-title mb-6 text-center">Editar Imagem (Gemini 2.5 Flash Image)</h2>
      <p className="text-center text-cyber-text-secondary mb-8">
        Carregue uma imagem e diga à IA como transformá-la.
      </p>

      <form onSubmit={handleEditImage} className="space-y-6">
        <div>
          <label className="block text-cyber-text text-sm font-bold mb-2">
            Carregar Imagem:
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="hidden"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-outline w-full py-3 flex items-center justify-center space-x-2"
            disabled={loading}
          >
            {uploadedFile ? `Alterar Imagem: ${uploadedFile.file.name}` : 'Selecionar Imagem'}
          </button>
          {uploadedFile && (
            <div className="mt-4 flex flex-col items-center">
              <img src={uploadedFile.previewUrl} alt="Imagem Carregada" className="max-h-64 object-contain rounded-lg border border-cyber-primary/50 shadow-glow-sm" />
              <p className="text-sm text-gray-400 mt-2">{uploadedFile.file.name}</p>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="editPrompt" className="block text-cyber-text text-sm font-bold mb-2">
            Instrução de Edição:
          </label>
          <textarea
            id="editPrompt"
            className="textarea-neon"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="ex: 'Adicionar um filtro retrô', 'Remover a pessoa no fundo', 'Fazer parecer uma pintura'."
            rows={3}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="btn-neon w-full py-3 flex items-center justify-center space-x-2"
          disabled={loading || !uploadedFile || !prompt.trim()}
        >
          {loading && (
            <svg className="animate-spin h-5 w-5 text-cyber-bg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          <span>{loading ? 'Editando...' : 'Editar Imagem'}</span>
        </button>
      </form>

      {error && (
        <div className="bg-red-900/20 text-red-400 p-4 rounded-lg mt-6 text-center border border-red-600 shadow-glow-sm">
          {error}
        </div>
      )}

      {editedImages.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-cyber-primary text-glow mb-4 text-center">Imagem Editada:</h3>
          <div className="grid grid-cols-1 gap-4">
            {editedImages.map((src, index) => (
              <div key={index} className="bg-gray-900 rounded-lg overflow-hidden border border-cyber-primary/50 shadow-glow-md">
                <img src={src} alt={`Imagem Editada ${index + 1}`} className="w-full h-auto object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageEditor;