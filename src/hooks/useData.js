import { useAuth } from '../context/AuthContext';
import { useAsyncData } from './useAsyncData';
import * as asistencia from '../services/asistenciaService';
import * as fichas from '../services/fichaService';
import * as sesiones from '../services/sesionService';
import * as justificaciones from '../services/justificacionService';
import * as notificaciones from '../services/notificacionService';
import * as seguimiento from '../services/seguimientoService';
import * as auth from '../services/authService';

// Un hook por caso de uso: la pantalla solo conoce { data, loading, error, reload }.
export const useMiHistorial = () => {
  const { user } = useAuth();
  return useAsyncData(() => asistencia.getMiHistorial(user), [user?.id]);
};
export const useFichas = () => {
  const { user } = useAuth();
  return useAsyncData(() => fichas.getFichas(user), [user?.id]);
};
export const useMatriculas = (idFicha) => useAsyncData(() => fichas.getMatriculas(idFicha), [idFicha]);
export const useSesionesHoy = () => {
  const { user } = useAuth();
  return useAsyncData(() => sesiones.getSesionesHoy(user), [user?.id]);
};
export const useSesion = (idSesion) => useAsyncData(() => sesiones.getSesion(idSesion), [idSesion]);
export const useJustificaciones = () => useAsyncData(() => justificaciones.getJustificaciones(), []);
export const useNotificaciones = () => {
  const { user } = useAuth();
  return useAsyncData(() => notificaciones.getNotificaciones(user), [user?.id]);
};
export const useSeguimiento = () => useAsyncData(() => seguimiento.getSeguimiento(), []);
export const usePerfil = () => {
  const { user } = useAuth();
  return useAsyncData(() => auth.getPerfil(user), [user?.id]);
};
