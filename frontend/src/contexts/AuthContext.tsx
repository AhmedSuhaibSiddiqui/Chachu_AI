import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { User, AuthResponse } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (usernameOrEmail: string, password: string, sessionId?: string) => Promise<User>;
  signup: (username: string, email: string, password: string, sessionId?: string) => Promise<User>;
  updatePreferences: (patch: Record<string, any>) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000';
const API  = `${BASE}/api/v1/auth`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Initialize and check current user session
  useEffect(() => {
    async function checkMe() {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API}/me`, {
          headers: {
            'Authorization': `Bearer ${storedToken}`
          }
        });
        if (res.ok) {
          const userData = await res.json() as User;
          setUser(userData);
          setToken(storedToken);
        } else {
          // Token is invalid/expired
          localStorage.removeItem('token');
          setUser(null);
          setToken(null);
        }
      } catch (err) {
        console.error('Failed to authenticate token', err);
        // On network error or other errors, don't clear token immediately
      } finally {
        setLoading(false);
      }
    }
    void checkMe();
  }, []);

  const login = useCallback(async (usernameOrEmail: string, password: string, sessionId?: string): Promise<User> => {
    const url = sessionId ? `${API}/login?session_id=${sessionId}` : `${API}/login`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username_or_email: usernameOrEmail, password })
    });
    if (!res.ok) {
      const errorMsg = await res.text();
      let parsedMsg = 'Login failed';
      try {
        parsedMsg = JSON.parse(errorMsg).detail || parsedMsg;
      } catch {}
      throw new Error(parsedMsg);
    }
    const data = await res.json() as AuthResponse;
    localStorage.setItem('token', data.access_token);
    setUser(data.user);
    setToken(data.access_token);
    return data.user;
  }, []);

  const signup = useCallback(async (username: string, email: string, password: string, sessionId?: string): Promise<User> => {
    const url = sessionId ? `${API}/signup?session_id=${sessionId}` : `${API}/signup`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });
    if (!res.ok) {
      const errorMsg = await res.text();
      let parsedMsg = 'Signup failed';
      try {
        parsedMsg = JSON.parse(errorMsg).detail || parsedMsg;
      } catch {}
      throw new Error(parsedMsg);
    }
    const data = await res.json() as AuthResponse;
    localStorage.setItem('token', data.access_token);
    setUser(data.user);
    setToken(data.access_token);
    return data.user;
  }, []);

  const updatePreferences = useCallback(async (patch: Record<string, any>) => {
    if (!token) return;
    const res = await fetch(`${API}/me/preferences`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(patch)
    });
    if (!res.ok) throw new Error('Failed to update preferences');
    const updatedUser = await res.json() as User;
    setUser(updatedUser);
  }, [token]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('conversations');
    localStorage.removeItem('session_id');
    setUser(null);
    setToken(null);
    // Reload page to reset state completely
    window.location.reload();
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, updatePreferences, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
