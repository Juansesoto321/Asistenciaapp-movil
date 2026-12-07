import usuarios from '../data/mock/usuarios.json';
import { MOCK_PASSWORD } from '../config/config';
import { usingMock } from '../config/settings';
import { ApiError, request } from './apiClient';
import { delay } from './mockUtils';

/**
 * Inicia sesión. Devuelve { token, usuario } en ambos modos.
 * API real: POST /api/auth/login  { correo, contrasena }
 */
export async function login(correo, contrasena) {
  if (usingMock()) {
    await delay();
    const usuario = usuarios.find((u) => u.correo === correo.trim().toLowerCase());
    if (!usuario || contrasena !== MOCK_PASSWORD) {
      throw new ApiError('Correo o contraseña incorrectos', { status: 401 });
    }
    const { id, nombres, apellidos, correo: mail, rol } = usuario;
    return { token: `mock-token-${id}`, usuario: { id, nombres, apellidos, correo: mail, rol } };
  }
  return request('/api/auth/login', { method: 'POST', body: { correo: correo.trim(), contrasena }, auth: false });
}

/** Perfil ampliado. API real: GET /api/auth/perfil */
export async function getPerfil(usuario) {
  if (usingMock()) {
    await delay(200);
    const completo = usuarios.find((u) => u.id === usuario.id);
    return completo ? { ...completo } : { ...usuario };
  }
  return request('/api/auth/perfil');
}
