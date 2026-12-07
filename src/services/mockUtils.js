import { config } from '../config/config';

const clone = (value) => JSON.parse(JSON.stringify(value));

/** Simula la latencia de red de una API real. */
export const delay = (ms = config.mockLatencyMs) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resuelve un dato simulado tras la latencia, devolviendo siempre una copia. */
export async function mockResponse(value) {
  await delay();
  return clone(value);
}
