
const AUTH_KEY = 'mushukcha_auth_config';
const SESSION_KEY = 'mushukcha_auth_session';

const DEFAULT_AUTH = {
  username: 'admin',
  password: '123'
};

export const initAuth = () => {
  if (!localStorage.getItem(AUTH_KEY)) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(DEFAULT_AUTH));
  }
};

export const login = (username: string, password: string): boolean => {
  initAuth();
  const config = JSON.parse(localStorage.getItem(AUTH_KEY) || JSON.stringify(DEFAULT_AUTH));
  if (config.username === username && config.password === password) {
    sessionStorage.setItem(SESSION_KEY, 'true');
    return true;
  }
  return false;
};

export const logout = () => {
  sessionStorage.removeItem(SESSION_KEY);
};

export const isAuthenticated = (): boolean => {
  return sessionStorage.getItem(SESSION_KEY) === 'true';
};

export const updateCredentials = (newUsername: string, newPassword: string) => {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ username: newUsername, password: newPassword }));
};

export const getCurrentUsername = (): string => {
    initAuth();
    const config = JSON.parse(localStorage.getItem(AUTH_KEY) || JSON.stringify(DEFAULT_AUTH));
    return config.username;
}
