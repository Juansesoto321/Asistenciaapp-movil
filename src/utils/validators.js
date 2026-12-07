const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Valida el formulario de login. Devuelve un mensaje de error o null. */
export function validateLogin(correo, contrasena) {
  if (!correo.trim() || !contrasena) return 'Escribe tu correo y contraseña.';
  if (!EMAIL.test(correo.trim())) return 'Escribe un correo válido (usuario@dominio.co).';
  return null;
}

/** Normaliza la URL del servidor: agrega http:// y quita barras finales. */
export function normalizeUrl(value) {
  let url = (value || '').trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`;
  return url.replace(/\/+$/, '');
}
