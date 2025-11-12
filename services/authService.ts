import { encode } from 'js-base64';

export interface User {
  email: string;
  passwordHash: string;
  isAdmin: boolean;
  approvalEndDate?: number; // Unix timestamp in milliseconds. Undefined for unapproved, rejected, or infinite admin.
                            // Use Number.MAX_SAFE_INTEGER for infinite for regular users.
}

// Credenciais do administrador padrão
const ADMIN_EMAIL = 'admin@imaginix.com';
const ADMIN_PASSWORD_RAW = '56232562ç';
const ADMIN_PASSWORD_HASH = encode(ADMIN_PASSWORD_RAW);

const USERS_STORAGE_KEY = 'imaginixUsers';
const CURRENT_USER_STORAGE_KEY = 'imaginixCurrentUser';

const getAllUsersFromStorage = (): User[] => {
  try {
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
  } catch (e) {
    console.error("Erro ao ler usuários do localStorage", e);
    return [];
  }
};

const saveAllUsersToStorage = (users: User[]): void => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.error("Erro ao salvar usuários no localStorage", e);
  }
};

const initializeAdminUser = () => {
  let users = getAllUsersFromStorage();
  const adminExists = users.some(user => user.email === ADMIN_EMAIL && user.isAdmin);
  if (!adminExists) {
    const adminUser: User = {
      email: ADMIN_EMAIL,
      passwordHash: ADMIN_PASSWORD_HASH,
      isAdmin: true,
      approvalEndDate: undefined, // Admins don't expire
    };
    users.push(adminUser);
    saveAllUsersToStorage(users);
  }
};

initializeAdminUser();

export const registerUser = (email: string, passwordRaw: string): boolean => {
  const users = getAllUsersFromStorage();
  if (users.some(user => user.email === email)) {
    return false; // Usuário já existe
  }

  const newUser: User = {
    email,
    passwordHash: encode(passwordRaw),
    isAdmin: false,
    approvalEndDate: undefined, // Novos usuários precisam de aprovação (no início, não têm data de fim)
  };
  users.push(newUser);
  saveAllUsersToStorage(users);
  return true;
};

export const loginUser = (email: string, passwordRaw: string): User | null => {
  const users = getAllUsersFromStorage();
  const foundUser = users.find(user => user.email === email && user.passwordHash === encode(passwordRaw));
  if (foundUser) {
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(foundUser));
    return foundUser;
  }
  return null;
};

export const logoutUser = (): void => {
  localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
};

export const getCurrentUser = (): User | null => {
  try {
    const userJson = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (e) {
    console.error("Erro ao ler usuário atual do localStorage", e);
    return null;
  }
};

// Define as durações em milissegundos
const DURATIONS_MS = {
  '3_days': 3 * 24 * 60 * 60 * 1000,
  '30_days': 30 * 24 * 60 * 60 * 1000,
  '6_months': 6 * 30 * 24 * 60 * 60 * 1000, // Aproximação, 1 mês = 30 dias
  '1_year': 365 * 24 * 60 * 60 * 1000,
  'infinite': Number.MAX_SAFE_INTEGER, // Representa aprovação infinita para usuários regulares
};

export type ApprovalDuration = keyof typeof DURATIONS_MS | 'reject';

export const updateUserApproval = (email: string, approvalDuration: ApprovalDuration): boolean => {
  let users = getAllUsersFromStorage();
  const userIndex = users.findIndex(user => user.email === email && !user.isAdmin);
  if (userIndex === -1) return false;

  const userToUpdate = users[userIndex];
  let newApprovalEndDate: number | undefined;

  if (approvalDuration === 'reject') {
    newApprovalEndDate = undefined;
  } else {
    newApprovalEndDate = Date.now() + DURATIONS_MS[approvalDuration];
  }

  const updatedUser: User = {
    ...userToUpdate,
    approvalEndDate: newApprovalEndDate,
  };

  users[userIndex] = updatedUser;
  saveAllUsersToStorage(users);

  // Atualiza o usuário atual se for ele mesmo
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.email === email) {
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(updatedUser));
  }
  return true;
};

export const getUsersForAdmin = (): User[] => {
  return getAllUsersFromStorage().filter(user => !user.isAdmin);
};

export const getAllNonAdminUsers = (): User[] => {
  return getAllUsersFromStorage().filter(user => !user.isAdmin);
};

// Helper function to check if a user is currently approved based on approvalEndDate
export const isUserCurrentlyApproved = (user: User | null): boolean => {
  if (!user) return false;
  if (user.isAdmin) return true; // Admins are always approved
  if (user.approvalEndDate === Number.MAX_SAFE_INTEGER) return true; // Infinite approval for regular user
  return user.approvalEndDate ? user.approvalEndDate > Date.now() : false;
};