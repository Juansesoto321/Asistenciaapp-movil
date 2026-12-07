import seguimiento from '../data/mock/seguimiento.json';
import { usingMock } from '../config/settings';
import { request } from './apiClient';
import { mockResponse } from './mockUtils';

/**
 * Indicadores para coordinación / programación.
 * API real: GET /api/reportes/estadisticas  +  GET /api/reportes/resumen
 */
export async function getSeguimiento() {
  if (usingMock()) return mockResponse(seguimiento);
  const [estadisticas, resumen] = await Promise.all([request('/api/reportes/estadisticas'), request('/api/reportes/resumen')]);
  return { estadisticas, resumen };
}
