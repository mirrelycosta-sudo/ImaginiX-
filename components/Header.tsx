import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Novo

// FIX: Changed export from default to named to resolve "Module has no default export" error in Layout.tsx.
export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isLoggedIn, isAdmin, logout } = useAuth(); // isApproved foi removido daqui pois não controla mais a visibilidade dos links

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Nova logo base64 para 'IMAGINIX' em formato arredondado (SVG com texto e glow)
  const IMAGINIX_LOGO_BASE64 = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIHJ4PSI1MCIgZmlsbD0iYmxhY2siLz4KICA8dGV4dCB4PSI1MCUiIHk9IjUwJSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9ImNlbnRyYWwiIGZpbGw9IiMwMEZGMDAiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiIGZvbnQtc2l6ZT0iMjAiIGZvbnQtd2VpZ2h0PSJib2xkIj5JTUFHSU5JWDwvdGV4dD4KICA8c3R5bGU+CiAgICB0ZXh0IHsKICAgICAgZmlsdGVyOiBkcm9wLXNoYWRvdygwIDAgMnB4ICMwMEZGMDApIGRyb3Atc2hhZGV3KCgwIDAgNXB4ICMwMEZGMDApOwogICAgfQogIDwvc3R5bGU+Cjwvc3ZnPg==";

  // Define os links de navegação baseados no status do usuário
  const getNavLinks = () => {
    const links = [];

    // Só adiciona o link "Painel" se o usuário estiver logado
    if (isLoggedIn) {
      links.push({ to: "/dashboard", label: "Painel" });
    }

    // O Chatbot agora é visível para qualquer usuário logado
    if (isLoggedIn) {
      links.push({ to: "/chatbot", label: "Chatbot" });
    }

    // Agora, as ferramentas de IA são visíveis para qualquer usuário logado,
    // a restrição de acesso será tratada DENTRO de cada componente da ferramenta.
    if (isLoggedIn) {
      links.push(
        { to: "/generate-image", label: "Gerar Imagem" },
        { to: "/edit-image", label: "Editar Imagem" },
        { to: "/analyze-image", label: "Analisar Imagem" },
        { to: "/quick-text", label: "Texto Rápido" },
      );
    }

    if (isLoggedIn && isAdmin) {
      links.push({ to: "/admin-panel", label: "Admin Panel" });
    }

    return links;
  };

  const navLinks = getNavLinks();

  return (
    <header className="w-full bg-cyber-bg py-4 border-b border-cyber-primary shadow-glow-sm relative z-50">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <NavLink to="/dashboard" className="flex items-center space-x-3">
          {/* Logo arredondada com texto 'IMAGINIX' e efeito neon */}
          <img
            src={IMAGINIX_LOGO_BASE64}
            alt="Imaginix Logo"
            className="h-10 w-10 rounded-full border-2 border-cyber-primary shadow-glow-sm"
          />
          {/* O texto "IMAGINIX" foi removido daqui pois já faz parte do logo acima */}
        </NavLink>

        <div className="hidden lg:flex space-x-6">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-cyber-text-secondary hover:text-cyber-primary transition-colors duration-300 relative group
                ${isActive ? 'text-cyber-primary after:scale-x-100' : ''}`
              }
            >
              {link.label}
              <span className="absolute left-0 bottom-0 h-0.5 bg-cyber-accent w-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </NavLink>
          ))}
          {/* Botão de Login/Logout */}
          {isLoggedIn ? (
            <button
              onClick={logout}
              className="text-cyber-text-secondary hover:text-cyber-primary transition-colors duration-300 relative group"
            >
              Logout
              <span className="absolute left-0 bottom-0 h-0.5 bg-cyber-accent w-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </button>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `text-cyber-text-secondary hover:text-cyber-primary transition-colors duration-300 relative group
                ${isActive ? 'text-cyber-primary after:scale-x-100' : ''}`
              }
            >
              Login
              <span className="absolute left-0 bottom-0 h-0.5 bg-cyber-accent w-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </NavLink>
          )}
        </div>

        <div className="lg:hidden">
          <button onClick={toggleMenu} className="text-cyber-primary focus:outline-none">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
              )}
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav className="lg:hidden absolute top-full left-0 w-full bg-cyber-bg border-b border-cyber-primary shadow-lg pb-4">
          <ul className="flex flex-col items-center space-y-4 pt-4">
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  onClick={toggleMenu}
                  className={({ isActive }) =>
                    `text-cyber-text-secondary text-lg hover:text-cyber-primary transition-colors duration-300
                    ${isActive ? 'text-cyber-primary font-bold' : ''}`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            {isLoggedIn ? (
              <li>
                <button
                  onClick={() => { logout(); toggleMenu(); }}
                  className="text-cyber-text-secondary text-lg hover:text-cyber-primary transition-colors duration-300"
                >
                  Logout
                </button>
              </li>
            ) : (
              <li>
                <NavLink
                  to="/login"
                  onClick={toggleMenu}
                  className={({ isActive }) =>
                    `text-cyber-text-secondary text-lg hover:text-cyber-primary transition-colors duration-300
                    ${isActive ? 'text-cyber-primary font-bold' : ''}`
                  }
                >
                  Login
                </NavLink>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
};