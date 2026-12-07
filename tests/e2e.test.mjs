// Pruebas funcionales E2E (CP-01 … CP-10) de AsistenciaApp Móvil.
// La app se ejecuta como build web de Expo (react-native-web) dentro de Chrome con
// viewport de teléfono (390×844 @2x). Cada prueba guarda su captura en
// docs/evidencias/capturas y el resultado se resume en docs/evidencias/resultados-e2e.json.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { startStaticServer, stopServer } from './helpers.mjs';
import { startStubApi } from './stub-api.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(root, 'docs', 'evidencias', 'capturas');
const APP_PORT = 8091;
const API_PORT = 4010;
const APP = `http://127.0.0.1:${APP_PORT}/`;
const API = `http://127.0.0.1:${API_PORT}`;
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';

fs.mkdirSync(SHOTS, { recursive: true });
let browser, appServer, apiServer;
const results = [];

before(async () => {
  assert.ok(fs.existsSync(path.join(root, 'dist', 'index.html')), 'Falta dist/. Ejecuta: npm run export:web');
  appServer = await startStaticServer(path.join(root, 'dist'), APP_PORT);
  apiServer = await startStubApi(API_PORT);
  browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
});

after(async () => {
  await browser?.close();
  await stopServer(appServer);
  if (apiServer?.listening) await stopServer(apiServer);
  const out = { generado: new Date().toISOString(), entorno: 'Expo web build (react-native-web) en Chrome, viewport 390x844 @2x, zona horaria America/Bogota', resultados: results };
  fs.writeFileSync(path.join(root, 'docs', 'evidencias', 'resultados-e2e.json'), JSON.stringify(out, null, 2));
});

async function newPage() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-CO', timezoneId: 'America/Bogota' });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.goto(APP);
  await page.getByTestId('btn-ingresar').waitFor();
  return page;
}

const tid = (page, id) => page.getByTestId(id);
async function login(page, demo) {
  await tid(page, `demo-${demo}`).click();
  await tid(page, 'btn-ingresar').click();
}
async function useApi(page) {
  await tid(page, 'btn-conexion').click();
  await tid(page, 'modo-api').click();
  await tid(page, 'input-url').fill(API);
  await tid(page, 'btn-guardar-url').click();
}
const shot = async (page, name) => { const f = `${name}.png`; await page.screenshot({ path: path.join(SHOTS, f) }); return f; };
const tabs = async (page) => (await page.locator('[data-testid^="tab-"]').allTextContents()).map((t) => t.trim());

/** Ejecuta un caso de prueba y registra su resultado real (Aprobado / Fallido). */
function cp(id, escenario, fn) {
  test(`${id} · ${escenario}`, async () => {
    const entry = { caso: id, escenario, estado: 'Fallido', capturas: [], detalle: '' };
    results.push(entry);
    const page = await newPage();
    try {
      entry.detalle = await fn(page, entry);
      assert.deepEqual(page.errors, [], 'La página no debe lanzar errores de JavaScript');
      entry.estado = 'Aprobado';
    } catch (e) {
      entry.detalle = `Error: ${e.message.split('\n')[0]}`;
      throw e;
    } finally {
      await page.context().close();
    }
  });
}

cp('CP-01', 'Login con credenciales válidas', async (page, e) => {
  await login(page, 'aprendiz');
  await tid(page, 'pantalla-inicio-aprendiz').waitFor();
  await tid(page, 'resumen-presentes').waitFor();
  e.capturas.push(await shot(page, 'CP-01_login-aprendiz-inicio'));
  await tid(page, 'tab-Perfil').click();
  await tid(page, 'btn-cerrar-sesion').click();
  await login(page, 'instructor');
  await tid(page, 'pantalla-inicio-instructor').waitFor();
  await tid(page, 'clase-hoy').first().waitFor();
  e.capturas.push(await shot(page, 'CP-01_login-instructor-inicio'));
  return 'Aprendiz e instructor ingresan y llegan a la pantalla de inicio de su rol.';
});

cp('CP-02', 'Validación de campos vacíos (sin llamar al servicio)', async (page, e) => {
  await useApi(page);
  const requests = [];
  page.on('request', (r) => { if (r.url().startsWith(API)) requests.push(r.url()); });
  await tid(page, 'btn-ingresar').click();
  await page.getByText('Escribe tu correo y contraseña.').waitFor();
  assert.equal(requests.length, 0, 'No debe enviarse ninguna petición al servidor');
  e.capturas.push(await shot(page, 'CP-02_campos-vacios'));
  await tid(page, 'input-correo').fill('correo-sin-arroba');
  await tid(page, 'input-contrasena').fill('x');
  await tid(page, 'btn-ingresar').click();
  await page.getByText('Escribe un correo válido', { exact: false }).waitFor();
  assert.equal(requests.length, 0);
  return 'Mensaje de campo obligatorio y de formato de correo; 0 peticiones al servidor.';
});

cp('CP-03', 'Credenciales incorrectas', async (page, e) => {
  await tid(page, 'input-correo').fill('laura.gomez@demo.sena.edu.co');
  await tid(page, 'input-contrasena').fill('ClaveIncorrecta1');
  await tid(page, 'btn-ingresar').click();
  await tid(page, 'login-error').waitFor();
  assert.match(await tid(page, 'login-error').innerText(), /Correo o contraseña incorrectos/);
  assert.ok(await tid(page, 'btn-ingresar').isVisible(), 'Permanece en Login');
  e.capturas.push(await shot(page, 'CP-03_credenciales-incorrectas'));
  // Mismo comportamiento contra el servidor de contrato (respuesta 401 real por HTTP).
  await useApi(page);
  await tid(page, 'btn-ingresar').click();
  await tid(page, 'login-error').waitFor();
  assert.match(await tid(page, 'login-error').innerText(), /Correo o contraseña incorrectos/);
  return 'Alerta de error y permanencia en Login, en modo simulado y en modo API (HTTP 401).';
});

cp('CP-04', 'Navegación condicional por rol', async (page, e) => {
  await login(page, 'aprendiz');
  await tid(page, 'tab-Inicio').waitFor();
  const aprendiz = await tabs(page);
  assert.deepEqual(aprendiz, ['Inicio', 'Asistencia', 'Avisos', 'Perfil']);
  e.capturas.push(await shot(page, 'CP-04_pestanas-aprendiz'));
  await tid(page, 'tab-Perfil').click();
  await tid(page, 'btn-cerrar-sesion').click();
  await login(page, 'instructor');
  await tid(page, 'tab-Inicio').waitFor();
  const instructor = await tabs(page);
  assert.deepEqual(instructor, ['Inicio', 'Fichas', 'Justif.', 'Avisos', 'Perfil']);
  e.capturas.push(await shot(page, 'CP-04_pestanas-instructor'));
  await tid(page, 'tab-Perfil').click();
  await tid(page, 'btn-cerrar-sesion').click();
  await login(page, 'coordinador');
  await tid(page, 'tab-Seguimiento').waitFor();
  const coord = await tabs(page);
  assert.deepEqual(coord, ['Seguimiento', 'Fichas', 'Avisos', 'Perfil']);
  await tid(page, 'seg-ficha').first().waitFor();
  e.capturas.push(await shot(page, 'CP-04_pestanas-coordinador'));
  return `Aprendiz: ${aprendiz.join(', ')} | Instructor: ${instructor.join(', ')} | Coordinador: ${coord.join(', ')}.`;
});

cp('CP-05', 'Navegación entre pestañas y stack sin perder estado', async (page, e) => {
  await login(page, 'instructor');
  await tid(page, 'clase-hoy').first().waitFor();
  await tid(page, 'tab-Justificaciones').click();
  await tid(page, 'justificacion-item').first().waitFor();
  await tid(page, 'filtro-pendiente').click();
  assert.equal(await tid(page, 'justificacion-item').count(), 2);
  await tid(page, 'tab-Fichas').click();
  await tid(page, 'ficha-item').first().waitFor();
  await tid(page, 'ficha-item').first().click();
  await tid(page, 'pantalla-detalle-ficha').waitFor();
  await tid(page, 'aprendiz-ficha').first().waitFor();
  assert.equal(await tid(page, 'aprendiz-ficha').count(), 8);
  e.capturas.push(await shot(page, 'CP-05_detalle-ficha'));
  await page.getByRole('link', { name: /Atrás/ }).click(); // flecha de regreso del encabezado (stack)
  await tid(page, 'ficha-item').first().waitFor();
  await tid(page, 'tab-Justificaciones').click();
  assert.equal(await tid(page, 'justificacion-item').count(), 2, 'El filtro "Pendientes" se conserva al volver a la pestaña');
  return 'Pestañas y detalle (stack) fluyen sin recargar; el filtro aplicado se conserva al volver.';
});

cp('CP-06', 'Consulta del historial de asistencia (aprendiz)', async (page, e) => {
  await login(page, 'aprendiz');
  await tid(page, 'resumen-presentes').waitFor();
  await tid(page, 'tab-Asistencia').click();
  await tid(page, 'estado-cargando').waitFor();
  e.capturas.push(await shot(page, 'CP-06_estado-cargando'));
  await tid(page, 'registro-asistencia').first().waitFor();
  assert.equal(await tid(page, 'registro-asistencia').count(), 12);
  e.capturas.push(await shot(page, 'CP-06_historial-asistencia'));
  await tid(page, 'filtro-tardanza').click();
  assert.equal(await tid(page, 'registro-asistencia').count(), 2);
  e.capturas.push(await shot(page, 'CP-06_historial-filtro-tardanza'));
  return 'Estado de carga visible; 12 registros con StatusBadge; el filtro "Tardanza" deja 2.';
});

cp('CP-07', 'Consulta de fichas y sesiones (instructor)', async (page, e) => {
  await login(page, 'instructor');
  await tid(page, 'clase-hoy').first().waitFor();
  e.capturas.push(await shot(page, 'CP-07_inicio-instructor-clases-hoy'));
  await tid(page, 'clase-hoy').first().click();
  await tid(page, 'pantalla-detalle-sesion').waitFor();
  await tid(page, 'aprendiz-sesion').first().waitFor();
  assert.equal(await tid(page, 'aprendiz-sesion').count(), 8);
  assert.equal((await tid(page, 'sesion-presentes').innerText()).split('\n')[0], '5');
  e.capturas.push(await shot(page, 'CP-07_detalle-sesion'));
  return 'Detalle de la sesión: 8 aprendices con estado y resumen (5 presentes).';
});

cp('CP-08', 'Cierre de sesión', async (page, e) => {
  await login(page, 'aprendiz');
  await tid(page, 'tab-Perfil').click();
  await tid(page, 'perfil-nombre').waitFor();
  e.capturas.push(await shot(page, 'CP-08_perfil-antes-de-cerrar'));
  await tid(page, 'btn-cerrar-sesion').click();
  await tid(page, 'btn-ingresar').waitFor();
  e.capturas.push(await shot(page, 'CP-08_login-tras-cerrar-sesion'));
  await page.reload();
  await tid(page, 'btn-ingresar').waitFor();
  assert.equal(await tid(page, 'tab-Inicio').count(), 0, 'La sesión no se restaura tras cerrarla');
  return 'Regresa a Login y, al recargar, no se restaura la sesión.';
});

cp('CP-09', 'Estado sin registros (Empty State)', async (page, e) => {
  await login(page, 'sin-registros');
  await tid(page, 'estado-vacio').waitFor();
  await page.getByText('Aún no tienes registros de asistencia').waitFor();
  e.capturas.push(await shot(page, 'CP-09_estado-vacio-inicio'));
  await tid(page, 'tab-Avisos').click();
  await page.getByText('No tienes notificaciones').waitFor();
  e.capturas.push(await shot(page, 'CP-09_estado-vacio-avisos'));
  return 'Pantallas informativas sin fallar cuando no hay registros ni notificaciones.';
});

cp('CP-10', 'Error de red con opción de reintento (servidor apagado)', async (page, e) => {
  if (!apiServer.listening) apiServer = await startStubApi(API_PORT);
  await useApi(page);
  await tid(page, 'input-correo').fill('laura.gomez@demo.sena.edu.co');
  await tid(page, 'input-contrasena').fill('Demo2026*');
  await tid(page, 'btn-ingresar').click();
  await tid(page, 'resumen-presentes').waitFor();
  await stopServer(apiServer); // se apaga el servidor: la conexión se rechaza de verdad
  await tid(page, 'tab-Asistencia').click();
  await tid(page, 'estado-error').waitFor();
  assert.match(await tid(page, 'estado-error').innerText(), /No se pudo conectar con el servidor/);
  e.capturas.push(await shot(page, 'CP-10_error-de-red'));
  apiServer = await startStubApi(API_PORT); // el servidor vuelve
  await tid(page, 'btn-reintentar').click();
  await tid(page, 'registro-asistencia').first().waitFor();
  e.capturas.push(await shot(page, 'CP-10_reintento-exitoso'));
  return 'ErrorBanner con "Reintentar" ante conexión rechazada; al volver el servidor, Reintentar carga los datos.';
});
