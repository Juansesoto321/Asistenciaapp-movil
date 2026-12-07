import { useAsyncData } from './useAsyncData';
import { fetchFichas, fetchRegistros, fetchRegistroById } from '../services/asistenciaService';

export const useFichas = () => useAsyncData(() => fetchFichas(), []);
export const useRegistros = (fichaId) => useAsyncData(() => fetchRegistros(fichaId), [fichaId]);
export const useRegistro = (id) => useAsyncData(() => fetchRegistroById(id), [id]);
