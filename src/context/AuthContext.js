import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { secureStorage } from '../storage/secureStorage';
import { loadSettings } from '../config/settings';
import { setAuthToken, setUnauthorizedHandler } from '../services/apiClient';
import * as authService from '../services/authService';

const KEY_SESION = 'asistenciaapp.sesion';
const AuthContext = createContext(null);

/**
 * Estado global de autenticación: usuario, rol y operaciones signIn / signOut.
 * Guarda la sesión en almacenamiento seguro y la restaura al abrir la app.
 */
export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready'
  const [session, setSession] = useState(null); // { token, usuario }
  const [notice, setNotice] = useState(null);

  const signOut = useCallback(async (message = null) => {
    setAuthToken(null);
    setSession(null);
    setNotice(message);
    try {
      await secureStorage.remove(KEY_SESION);
    } catch {
      /* si no se puede borrar, la sesión ya quedó invalidada en memoria */
    }
  }, []);

  const signIn = useCallback(async (correo, contrasena) => {
    const data = await authService.login(correo, contrasena);
    setAuthToken(data.token);
    setSession(data);
    setNotice(null);
    try {
      await secureStorage.set(KEY_SESION, JSON.stringify(data));
    } catch {
      /* sin persistencia: la sesión dura mientras la app esté abierta */
    }
    return data.usuario;
  }, []);

  useEffect(() => {
    // Si el servidor responde 401 (token vencido) se cierra la sesión.
    setUnauthorizedHandler(() => signOut('Tu sesión expiró. Inicia sesión de nuevo.'));
    const restore = async () => {
      await loadSettings();
      try {
        const raw = await secureStorage.get(KEY_SESION);
        if (raw) {
          const saved = JSON.parse(raw);
          setAuthToken(saved.token);
          setSession(saved);
        }
      } catch {
        /* sesión ilegible: se pide login */
      }
      setStatus('ready');
    };
    restore();
  }, [signOut]);

  const value = useMemo(
    () => ({ status, user: session?.usuario ?? null, token: session?.token ?? null, notice, signIn, signOut }),
    [status, session, notice, signIn, signOut]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
