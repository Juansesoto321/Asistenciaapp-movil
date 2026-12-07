import historial from '../data/mock/historial.json';
import { usingMock } from '../config/settings';
import { request } from './apiClient';
import { mockResponse } from './mockUtils';

const ASISTIO = ['presente', 'tardanza', 'justificada'];
const MINIMO = 80;

/** Misma fórmula que el backend (reportes.historialAprendiz). */
export function calcularResumen(detalle, minimo = MINIMO) {
  const total = detalle.length;
  const asistidas = detalle.filter((d) => ASISTIO.includes(d.estado)).length;
  const cuenta = (estado) => detalle.filter((d) => d.estado === estado).length;
  return {
    total,
    presentes: cuenta('presente'),
    tardanzas: cuenta('tardanza'),
    ausencias: cuenta('ausente'),
    justificadas: cuenta('justificada'),
    porcentaje: total ? Math.round((asistidas / total) * 100) : 100,
    minimo,
  };
}

/**
 * Historial de asistencia del aprendiz autenticado.
 * API real: GET /api/reportes/mi-historial  ->  { fichas, id_ficha, detalle[], resumen }
 */
export async function getMiHistorial(usuario) {
  if (usingMock()) {
    const datos = historial[String(usuario.id)] || { fichas: [], id_ficha: null, detalle: [] };
    return mockResponse({ ...datos, resumen: datos.id_ficha ? calcularResumen(datos.detalle) : null });
  }
  return request('/api/reportes/mi-historial');
}
