import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-cyber-bg py-8 border-t border-cyber-primary text-cyber-text-secondary text-center shadow-inner mt-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row justify-between items-center">
          <div className="mb-4 sm:mb-0">
            <div className="text-2xl font-bold text-cyber-primary text-glow">IMAGINIX</div>
          </div>
          <div className="flex flex-wrap gap-4 sm:gap-6 text-sm">
            <a href="#" className="text-cyber-text-secondary hover:text-cyber-primary transition-colors duration-300">Termos de Uso</a>
            <a href="#" className="text-cyber-text-secondary hover:text-cyber-primary transition-colors duration-300">Política de Privacidade</a>
            <a href="#" className="text-cyber-text-secondary hover:text-cyber-primary transition-colors duration-300">Suporte</a>
            <a href="#" className="text-cyber-text-secondary hover:text-cyber-primary transition-colors duration-300">Contato</a>
          </div>
        </div>
        <p className="mt-8 text-xs text-gray-500">&copy; {new Date().getFullYear()} Imaginix. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
};

export default Footer;