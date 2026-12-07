// Paleta oficial de AsistenciaApp: #0c0d0d (tinta), #28ca69 (verde) y blanco.
// Los textos sobre verde usan tinta oscura para mantener contraste legible (WCAG AA).
export const colors = {
  ink: '#0c0d0d',
  brand: '#28ca69',
  brandDark: '#117a3c',
  brandSoft: '#e6f9ee',
  bg: '#f4f6f5',
  card: '#ffffff',
  text: '#0c0d0d',
  muted: '#5a645f',
  border: '#dbe1de',
  danger: '#b42318',
  dangerBg: '#fdecea',
  warn: '#8a5a00',
  warnBg: '#fff3d1',
  info: '#175cd3',
  infoBg: '#e8f0fe',
  success: '#117a3c',
  successBg: '#e6f9ee',
  neutralBg: '#eceff1',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };

// Roles reales del backend de AsistenciaApp (columna usuario.rol).
export const ROLES = {
  APRENDIZ: 'aprendiz',
  INSTRUCTOR: 'instructor',
  COORDINADOR: 'coordinador',
  PROGRAMADOR: 'programador',
};

export const ROL_LABEL = {
  aprendiz: 'Aprendiz',
  instructor: 'Instructor',
  coordinador: 'Coordinador',
  programador: 'Programador académico',
};
