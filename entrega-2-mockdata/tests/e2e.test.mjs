// Pruebas funcionales E2E (E2-01 … E2-07) de la app de Mock Data (Entrega 2).
// Se ejecuta el build web de Expo en Chrome con viewport móvil 390×844 @2x.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { startStaticServer, stopServer } from './helpers.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(root, 'docs', 'evidencias', 'capturas');
const APP = 'http://127.0.0.1:8092/';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
fs.mkdirSync(SHOTS, { recursive: true });
let browser, server;
const results = [];

before(async () => {
  assert.ok(fs.existsSync(path.join(root, 'dist', 'index.html')), 'Falta dist/. Ejecuta: npm run export:web');
  server = await startStaticServer(path.join(root, 'dist'), 8092);
  browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
});
after(async () => {
  await browser?.close();
  await stopServer(server);
  fs.writeFileSync(path.join(root, 'docs', 'evidencias', 'resultados-e2e.json'), JSON.stringify({ generado: new Date().toISOString(), entorno: 'Expo web build (react-native-web) en Chrome, viewport 390x844 @2x', resultados: results }, null, 2));
});

const tid = (page, id) => page.getByTestId(id);
const shot = async (page, name) => { await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); return `${name}.png`; };

function cp(id, escenario, fn) {
  test(`${id} · ${escenario}`, async () => {
    const entry = { caso: id, escenario, estado: 'Fallido', capturas: [], detalle: '' };
    results.push(entry);
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-CO' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await page.goto(APP);
      entry.detalle = await fn(page, entry);
      assert.deepEqual(errors, []);
      entry.estado = 'Aprobado';
    } catch (e) { entry.detalle = `Error: ${e.message.split('\n')[0]}`; throw e; } finally { await context.close(); }
  });
}

cp('E2-01', 'Carga inicial: estado de carga y luego listado de registros', async (page, e) => {
  await tid(page, 'estado-cargando').waitFor();
  e.capturas.push(await shot(page, 'E2-01_estado-cargando'));
  await tid(page, 'registro-item').first().waitFor();
  assert.equal(await tid(page, 'registro-item').count(), 11);
  e.capturas.push(await shot(page, 'E2-01_listado-registros'));
  return 'Primero aparece el indicador de carga; después los 11 registros del JSON.';
});
cp('E2-02', 'Selección de ficha: filtra la lista y muestra estado vacío si no hay registros', async (page, e) => {
  await tid(page, 'registro-item').first().waitFor();
  await tid(page, 'ficha-3311990').click();
  await tid(page, 'registro-item').first().waitFor();
  assert.equal(await tid(page, 'registro-item').count(), 4);
  e.capturas.push(await shot(page, 'E2-02_filtro-ficha-3311990'));
  await tid(page, 'ficha-3299001').click();
  await tid(page, 'estado-vacio').waitFor();
  await page.getByText('Esta ficha no tiene registros').waitFor();
  e.capturas.push(await shot(page, 'E2-02_estado-vacio'));
  return 'Ficha 3311990 → 4 registros; ficha 3299001 → estado vacío informativo.';
});
cp('E2-03', 'Selección de un registro y pantalla de detalle', async (page, e) => {
  await tid(page, 'registro-item').first().waitFor();
  await tid(page, 'registro-item').first().click();
  await tid(page, 'pantalla-detalle').waitFor();
  await page.getByText('Jesús Ropero Barbosa').waitFor();
  await page.getByText('Análisis y Desarrollo de Software').waitFor();
  e.capturas.push(await shot(page, 'E2-03_detalle-registro'));
  return 'El detalle muestra el registro y los datos de su ficha relacionada (relación 1:N por fichaId).';
});
cp('E2-04', 'Búsqueda por nombre y estado "sin resultados"', async (page, e) => {
  await tid(page, 'registro-item').first().waitFor();
  await tid(page, 'input-busqueda').fill('laura');
  assert.equal(await tid(page, 'registro-item').count(), 2);
  await tid(page, 'input-busqueda').fill('zzzz');
  await page.getByText('Sin resultados').waitFor();
  e.capturas.push(await shot(page, 'E2-04_busqueda-sin-resultados'));
  return '“laura” → 2 registros; “zzzz” → estado "Sin resultados".';
});
cp('E2-05', 'Estado de error y reintento', async (page, e) => {
  await tid(page, 'registro-item').first().waitFor();
  await tid(page, 'btn-simular-error').click();
  await tid(page, 'btn-recargar').click();
  await tid(page, 'estado-error').waitFor();
  e.capturas.push(await shot(page, 'E2-05_estado-error'));
  await tid(page, 'btn-simular-error').click(); // desactiva la falla simulada
  await tid(page, 'btn-reintentar').click();
  await tid(page, 'registro-item').first().waitFor();
  assert.equal(await tid(page, 'registro-item').count(), 11);
  return 'Con la falla simulada aparece el ErrorBanner; al desactivarla, Reintentar vuelve a cargar los 11 registros.';
});
cp('E2-06', 'Actualización de interfaz al cambiar de ficha (estado y props)', async (page, e) => {
  await tid(page, 'registro-item').first().waitFor();
  await tid(page, 'ficha-3311983').click();
  await page.getByText('Ficha 3311983 · datos simulados (JSON)').waitFor();
  await tid(page, 'registro-item').first().waitFor();
  assert.equal(await tid(page, 'registro-item').count(), 7);
  return 'Al cambiar el estado `fichaId` el hook recarga y el subtítulo y la lista se actualizan (7 registros).';
});
cp('E2-07', 'Volver desde el detalle conserva la ficha seleccionada', async (page, e) => {
  await tid(page, 'registro-item').first().waitFor();
  await tid(page, 'ficha-3311990').click();
  await tid(page, 'registro-item').first().waitFor();
  await tid(page, 'registro-item').first().click();
  await tid(page, 'pantalla-detalle').waitFor();
  await page.getByRole('link', { name: /Atrás/ }).click();
  await page.getByText('Ficha 3311990 · datos simulados (JSON)').waitFor();
  return 'La pantalla de lista conserva su estado al regresar del detalle.';
});
