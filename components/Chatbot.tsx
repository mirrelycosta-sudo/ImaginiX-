import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createChatSession, sendMessageToChat } from '../services/geminiService';
import { ChatMessage } from '../types';
import { GoogleGenAI } from '@google/genai';

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatRef = useRef<ReturnType<GoogleGenAI['chats']['create']> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const systemInstruction = 'Você é um assistente de IA prestativo e amigável, pronto para responder a perguntas e fornecer ideias criativas. Mantenha as respostas concisas e envolventes.';

  const initializeChat = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const newChat = await createChatSession('gemini-2.5-flash', systemInstruction);
      chatRef.current = newChat;
    } catch (err) {
      console.error('Falha ao inicializar o chat:', err);
      setError('Falha ao inicializar o chat. Por favor, tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array to run only once

  useEffect(() => {
    initializeChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || !chatRef.current) return;

    const userMessage: ChatMessage = { role: 'user', text: input.trim() };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const modelResponse = await sendMessageToChat(chatRef.current, input.trim());
      setMessages((prevMessages) => [...prevMessages, modelResponse]);
    } catch (err) {
      console.error('Falha ao enviar mensagem:', err);
      setError('Falha ao obter uma resposta da IA. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] md:h-[calc(100vh-120px)] bg-cyber-bg rounded-lg overflow-hidden shadow-glow-md p-4 relative">
      <h2 className="card-title mb-4 text-center">Chatbot de IA</h2>

      <div className="flex-grow overflow-y-auto p-2 space-y-4 custom-scrollbar">
        {messages.length === 0 && !loading && (
          <div className="text-center text-gray-500 mt-20">
            Inicie uma conversa! Digite sua pergunta abaixo.
          </div>
        )}
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[70%] p-3 rounded-lg shadow-md ${
                msg.role === 'user'
                  ? 'bg-cyber-accent text-cyber-bg self-end'
                  : 'bg-gray-800 text-cyber-text self-start border border-cyber-primary/30'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="max-w-[70%] p-3 rounded-lg bg-gray-800 text-cyber-text border border-cyber-primary/30">
              <div className="flex items-center">
                <div className="animate-pulse flex space-x-2">
                  <div className="w-2 h-2 bg-cyber-primary rounded-full"></div>
                  <div className="w-2 h-2 bg-cyber-primary rounded-full"></div>
                  <div className="w-2 h-2 bg-cyber-primary rounded-full"></div>
                </div>
                <span className="ml-2">A IA está pensando...</span>
              </div>
            </div>
          </div>
        )}
        {error && (
          <div className="text-red-500 text-center p-2 bg-red-900/20 rounded-lg">
            {error}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="mt-4 flex sticky bottom-0 z-10 bg-cyber-bg py-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite sua mensagem..."
          className="flex-grow input-neon mr-2"
          disabled={loading}
        />
        <button
          type="submit"
          className="btn-neon px-6 py-3"
          disabled={loading || !input.trim()}
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5 text-cyber-bg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            'Enviar'
          )}
        </button>
      </form>
    </div>
  );
};

export default Chatbot;