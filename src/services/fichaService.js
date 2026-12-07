import fichas from '../data/mock/fichas.json';
import matriculas from '../data/mock/matriculas.json';
import { usingMock } from '../config/settings';
import { request } from './apiClient';
import { mockResponse } from './mockUtils';

/** API real: GET /api/fichas (el instructor solo recibe las suyas). */
export async function getFichas(usuario) {
  if (usingMock()) {
    const visibles = usuario.rol === 'instructor' ? fichas.filter((f) => f.id_instructor === usuario.id) : fichas;
    return mockResponse(visibles);
  }
  return request('/api/fichas');
}

/** API real: GET /api/fichas/:id/matriculas (instructor, coordinador, programador). */
export async function getMatriculas(idFicha) {
  if (usingMock()) return mockResponse(matriculas[String(idFicha)] || []);
  return request(`/api/fichas/${idFicha}/matriculas`);
}
