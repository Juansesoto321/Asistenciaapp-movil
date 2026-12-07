import { config } from '../config/config';
import { getSettings } from '../config/settings';

/** Error normalizado: kind = 'network' | 'timeout' | 'http'. */
export class ApiError extends Error {
  constructor(message, { status = null, kind = 'http' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.kind = kind;
  }
}

let authToken = null;
let onUnauthorized = null;

export const setAuthToken = (token) => {
  authToken = token;
};
/** El AuthContext registra aquí qué hacer cuando el servidor responde 401. */
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

/**
 * Cliente HTTP único de la app (Fase 2). Agrega el token JWT, aplica un
 * tiempo máximo de espera y traduce los fallos a ApiError con mensajes
 * entendibles. Los endpoints responden { mensaje } cuando hay un error.
 */
export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const { apiUrl } = getSettings();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.requestTimeoutMs);

  let response;
  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(auth && authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    if (e?.name === 'AbortError') {
      throw new ApiError('El servidor tardó demasiado en responder. Intenta de nuevo.', { kind: 'timeout' });
    }
    throw new ApiError(`No se pudo conectar con el servidor (${apiUrl}). Revisa tu conexión y la dirección configurada.`, {
      kind: 'network',
    });
  } finally {
    clearTimeout(timer);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && auth && onUnauthorized) onUnauthorized();
    throw new ApiError(data.mensaje || `Error ${response.status} del servidor`, { status: response.status });
  }
  return data;
}
