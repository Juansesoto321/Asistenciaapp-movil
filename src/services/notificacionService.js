import notificaciones from '../data/mock/notificaciones.json';
import { usingMock } from '../config/settings';
import { request } from './apiClient';
import { mockResponse } from './mockUtils';

// En modo mock las notificaciones leídas se recuerdan solo mientras la app está abierta.
const leidasMock = new Set();

/** API real: GET /api/notificaciones (últimas 50 del usuario). */
export async function getNotificaciones(usuario) {
  if (usingMock()) {
    const lista = (notificaciones[String(usuario.id)] || []).map((n) => ({
      ...n,
      leida: n.leida || leidasMock.has(n.id_notificacion),
    }));
    return mockResponse(lista);
  }
  return request('/api/notificaciones');
}

/** API real: PATCH /api/notificaciones/:id/leida */
export async function marcarLeida(idNotificacion) {
  if (usingMock()) {
    leidasMock.add(idNotificacion);
    return { ok: true };
  }
  return request(`/api/notificaciones/${idNotificacion}/leida`, { method: 'PATCH' });
}
