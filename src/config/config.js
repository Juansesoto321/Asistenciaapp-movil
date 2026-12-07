// Configuración por defecto. Los valores EXPO_PUBLIC_* se leen en tiempo de
// compilación (ver .env.example). Desde la pantalla de Login también se puede
// cambiar el modo de datos y la URL del servidor sin editar código.
export const config = {
  // 'mock' = Fase 1 (JSON local simulado) · 'api' = Fase 2 (backend Node/Express)
  dataMode: process.env.EXPO_PUBLIC_DATA_MODE || 'mock',
  // 10.0.2.2 es el "localhost" del PC visto desde el emulador de Android.
  apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:4000',
  // Latencia artificial de la capa mock, para poder ver el estado "cargando".
  mockLatencyMs: Number(process.env.EXPO_PUBLIC_MOCK_LATENCY_MS || 450),
  requestTimeoutMs: 10000,
};

// Credencial SIMULADA solo para el modo mock. No corresponde a ninguna cuenta
// real del backend (las cuentas reales se validan siempre en el servidor).
export const MOCK_PASSWORD = 'Demo2026*';
