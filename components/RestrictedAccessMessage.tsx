import React from 'react';

const RestrictedAccessMessage: React.FC = () => {
  return (
    <div className="text-center bg-red-900/30 p-6 rounded-lg border border-red-500/50 shadow-glow-sm my-8 z-10 relative">
      <h3 className="text-2xl text-red-300 font-semibold mb-4">Acesso Restrito</h3>
      <p className="text-lg text-red-400 mb-6">
        Este recurso requer aprovação premium. Adquira seu plano para acesso completo:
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
  );
};

export default RestrictedAccessMessage;