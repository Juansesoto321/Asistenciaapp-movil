// Ejecuta el build web con latencia visible y luego las pruebas E2E (multiplataforma).
import { spawnSync } from 'node:child_process';

const env = { ...process.env, EXPO_PUBLIC_MOCK_LATENCY_MS: '1200', CI: '1' };
const win = process.platform === 'win32';

console.log('1/2 Compilando build web de Expo (dist/)…');
let r = spawnSync('npx', ['expo', 'export', '--platform', 'web'], { stdio: 'inherit', env, shell: win });
if (r.status) process.exit(r.status);

console.log('2/2 Ejecutando pruebas E2E E2-01 a E2-07…');
r = spawnSync(process.execPath, ['--test', '--test-reporter=spec', 'tests/e2e.test.mjs'], { stdio: 'inherit', env });
process.exit(r.status ?? 1);
