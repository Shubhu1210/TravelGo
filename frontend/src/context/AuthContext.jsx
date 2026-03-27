/* AuthContext.jsx — provides auth state and helpers to the app */
import React, { createContext, useState, useEffect } from 'react';
import API from '../api/axios';

export const AuthContext = createContext(null);

// Provides auth context to children components
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('travelgo_token') || null);
  const [isLoading, setIsLoading] = useState(true); // prevents protected-route flicker

  // Loads user info from server if a stored token exists
  async function loadUser() {
    try {
      if (!token) return;
      const res = await API.get('/auth/me');
      setUser(res.data);
    } catch (err) {
      // Token is expired or invalid — clear it
      setUser(null);
      setToken(null);
      localStorage.removeItem('travelgo_token');
    } finally {
      setIsLoading(false);
    }
  }

  // Logs in user, stores JWT in localStorage, and updates context
  async function login(email, password) {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('travelgo_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  }

  // Registers a new user (does not auto-login)
  async function register(name, email, password) {
    const res = await API.post('/auth/register', { name, email, password });
    return res.data;
  }

  // Logs out: notifies server, then clears local auth state
  async function logout() {
    try {
      await API.post('/auth/logout');
    } catch (networkError) {
      // Ignore network errors on logout — clear state regardless
    } finally {
      localStorage.removeItem('travelgo_token');
      setToken(null);
      setUser(null);
    }
  }

  // Load the user profile whenever the token changes (e.g. on page refresh or after login)
  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }
    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}