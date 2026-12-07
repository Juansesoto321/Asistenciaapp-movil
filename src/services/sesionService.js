import sesiones from '../data/mock/sesiones.json';
import { usingMock } from '../config/settings';
import { ApiError, request } from './apiClient';
import { mockResponse } from './mockUtils';

/** API real: GET /api/sesiones/hoy (clases programadas hoy, con sus contadores). */
export async function getSesionesHoy(usuario) {
  if (usingMock()) {
    const hoy = usuario.rol === 'instructor' ? sesiones.hoy.filter((s) => s.id_instructor === usuario.id) : sesiones.hoy;
    return mockResponse(hoy);
  }
  return request('/api/sesiones/hoy');
}

/** API real: GET /api/sesiones/:id -> detalle + aprendices con su estado. */
export async function getSesion(idSesion) {
  if (usingMock()) {
    const detalle = sesiones.detalle[String(idSesion)];
    if (!detalle) throw new ApiError('Sesión no encontrada', { status: 404 });
    return mockResponse(detalle);
  }
  return request(`/api/sesiones/${idSesion}`);
}
