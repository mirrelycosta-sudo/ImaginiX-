import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  requiresAuth?: boolean;
  requiresAdmin?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiresAuth = true,
  requiresAdmin = false,
}) => {
  const { isLoggedIn, isAdmin } = useAuth();

  if (requiresAuth && !isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (requiresAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />; // Redireciona se não for admin
  }

  // Se o usuário está logado (e é admin se required), permite renderizar os filhos.
  // Os componentes filhos lidarão com a lógica de 'isApproved'.
  return <>{children}</>;
};

export default ProtectedRoute;