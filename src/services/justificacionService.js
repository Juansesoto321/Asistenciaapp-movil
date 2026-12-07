import justificaciones from '../data/mock/justificaciones.json';
import { usingMock } from '../config/settings';
import { request } from './apiClient';
import { mockResponse } from './mockUtils';

/**
 * Bandeja de justificaciones.
 * API real: GET /api/justificaciones (instructor: las suyas; coordinación: todas).
 * La validación (PATCH /api/justificaciones/:id) queda para la Fase 2 (EP-05).
 */
export async function getJustificaciones() {
  if (usingMock()) return mockResponse(justificaciones);
  return request('/api/justificaciones');
}
