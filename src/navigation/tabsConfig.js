import HomeAprendizScreen from '../screens/aprendiz/HomeAprendizScreen';
import AsistenciaHistoryScreen from '../screens/aprendiz/AsistenciaHistoryScreen';
import HomeInstructorScreen from '../screens/instructor/HomeInstructorScreen';
import FichasScreen from '../screens/instructor/FichasScreen';
import SeguimientoScreen from '../screens/coordinador/SeguimientoScreen';
import JustificacionesScreen from '../screens/shared/JustificacionesScreen';
import NotificacionesScreen from '../screens/shared/NotificacionesScreen';
import PerfilScreen from '../screens/shared/PerfilScreen';

/**
 * RFM-03 / HU-02: cada rol recibe ÚNICAMENTE sus pestañas. Una pantalla que no
 * está en esta tabla simplemente no existe en la navegación de ese usuario.
 */
export const TABS_BY_ROLE = {
  aprendiz: [
    { name: 'Inicio', component: HomeAprendizScreen },
    { name: 'Asistencia', component: AsistenciaHistoryScreen },
    { name: 'Avisos', component: NotificacionesScreen },
    { name: 'Perfil', component: PerfilScreen },
  ],
  instructor: [
    { name: 'Inicio', component: HomeInstructorScreen },
    { name: 'Fichas', component: FichasScreen },
    { name: 'Justificaciones', label: 'Justif.', component: JustificacionesScreen },
    { name: 'Avisos', component: NotificacionesScreen },
    { name: 'Perfil', component: PerfilScreen },
  ],
  coordinador: [
    { name: 'Seguimiento', component: SeguimientoScreen },
    { name: 'Fichas', component: FichasScreen },
    { name: 'Avisos', component: NotificacionesScreen },
    { name: 'Perfil', component: PerfilScreen },
  ],
};
// El programador académico consulta lo mismo que la coordinación (sin acciones de gestión).
TABS_BY_ROLE.programador = TABS_BY_ROLE.coordinador;

// Pantallas de detalle (stack) que solo existen para roles con supervisión.
export const DETAIL_ROLES = ['instructor', 'coordinador', 'programador'];
