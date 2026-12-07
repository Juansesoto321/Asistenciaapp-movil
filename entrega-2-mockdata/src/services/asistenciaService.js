import mockData from '../data/mockData.json';

// ── Capa de SERVICIOS ───────────────────────────────────────────────
// Única parte de la app que conoce el origen de los datos. Hoy lee un JSON local
// simulando latencia de red; para usar una API real solo se reemplaza el cuerpo
// de estas funciones por fetch(...) y los hooks, componentes y pantallas no cambian.

const LATENCIA_MS = Number(process.env.EXPO_PUBLIC_MOCK_LATENCY_MS || 600);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const copia = (valor) => JSON.parse(JSON.stringify(valor));

// Interruptor de demostración para poder ver el estado de ERROR sin apagar nada.
let fallaSimulada = false;
export const setFallaSimulada = (activa) => { fallaSimulada = activa; };
export const getFallaSimulada = () => fallaSimulada;

async function simularRed() {
  await delay(LATENCIA_MS);
  if (fallaSimulada) throw new Error('No fue posible cargar los registros simulados. (Falla simulada activa)');
}

/** Colección "fichas". Equivale a GET /fichas. */
export async function fetchFichas() {
  await simularRed();
  return copia(mockData.fichas);
}

/** Colección "registrosAsistencia", opcionalmente filtrada por ficha. Equivale a GET /registros?fichaId=... */
export async function fetchRegistros(fichaId = null) {
  await simularRed();
  const lista = fichaId ? mockData.registrosAsistencia.filter((r) => r.fichaId === fichaId) : mockData.registrosAsistencia;
  return copia(lista);
}

/** Un registro con su ficha (relación 1:N por fichaId). Equivale a GET /registros/:id. */
export async function fetchRegistroById(id) {
  await simularRed();
  const registro = mockData.registrosAsistencia.find((r) => r.id === id);
  if (!registro) throw new Error('El registro solicitado no existe.');
  const ficha = mockData.fichas.find((f) => f.id === registro.fichaId) || null;
  return copia({ registro, ficha });
}
