import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User, loginUser, logoutUser, registerUser, getCurrentUser, updateUserApproval, getAllNonAdminUsers, isUserCurrentlyApproved, ApprovalDuration } from '../services/authService';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  isLoggedIn: boolean;
  currentUser: User | null;
  isAdmin: boolean;
  isApproved: boolean; // Derived from currentUser.approvalEndDate
  login: (email: string, passwordRaw: string) => Promise<string | null>;
  register: (email: string, passwordRaw: string) => Promise<string | null>;
  logout: () => void;
  approveUser: (email: string, duration: ApprovalDuration) => void;
  rejectUser: (email: string) => void;
  getAllUsers: () => User[]; // Changed from getPendingUsers to getAllUsers
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  // isApproved will now be derived from currentUser and its approvalEndDate
  const isApproved = isUserCurrentlyApproved(currentUser);
  const navigate = useNavigate();

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setIsLoggedIn(true);
      setCurrentUser(user);
      setIsAdmin(user.isAdmin);
      // isApproved is now derived in render, no need to set state here directly
    }
  }, []);

  const login = async (email: string, passwordRaw: string): Promise<string | null> => {
    const user = loginUser(email, passwordRaw);
    if (user) {
      setIsLoggedIn(true);
      setCurrentUser(user);
      setIsAdmin(user.isAdmin);
      // isApproved is derived
      return null;
    }
    return 'Credenciais inválidas.';
  };

  const register = async (email: string, passwordRaw: string): Promise<string | null> => {
    const success = registerUser(email, passwordRaw);
    if (success) {
      const user = loginUser(email, passwordRaw);
      if (user) {
        setIsLoggedIn(true);
        setCurrentUser(user);
        setIsAdmin(user.isAdmin);
        // isApproved is derived (will be false initially for new users)
        navigate('/dashboard');
        return null;
      }
      return 'Erro desconhecido após o registro.';
    }
    return 'Este email já está registrado.';
  };

  const logout = () => {
    logoutUser();
    setIsLoggedIn(false);
    setCurrentUser(null);
    setIsAdmin(false);
    // isApproved will become false naturally
    navigate('/login');
  };

  const approveUser = (email: string, duration: ApprovalDuration) => {
    updateUserApproval(email, duration);
    // Force a re-fetch of current user to update derived states if the current user was approved
    const updatedCurrentUser = getCurrentUser();
    if (updatedCurrentUser && updatedCurrentUser.email === email) {
      setCurrentUser(updatedCurrentUser);
    }
  };

  const rejectUser = (email: string) => {
    updateUserApproval(email, 'reject');
    // Force a re-fetch of current user to update derived states if the current user was rejected
    if (currentUser && currentUser.email === email) {
      setCurrentUser(getCurrentUser()); // Re-fetch to update approvalEndDate to undefined
    }
  };

  const getAllUsers = (): User[] => {
    // This will return all non-admin users, regardless of approval status
    return getAllNonAdminUsers();
  };

  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      currentUser,
      isAdmin,
      isApproved,
      login,
      register,
      logout,
      approveUser,
      rejectUser,
      getAllUsers, // Changed from getPendingUsers
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};