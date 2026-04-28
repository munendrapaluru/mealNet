import { User, UserRole } from '../types';

const USERS_KEY = 'mealnet_users';
const SESSION_KEY = 'mealnet_session';

export const getStoredUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

export const saveUser = (user: User) => {
  const users = getStoredUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const setSession = (user: User) => {
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    isLoggedIn: true,
    userRole: user.role,
    currentUser: user
  }));
};

export const getSession = () => {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
};

export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
};
