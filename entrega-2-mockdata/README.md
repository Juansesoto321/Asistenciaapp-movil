# Entrega 2 · AsistenciaApp con datos JSON simulados (Mock Data)

App React Native + Expo (SDK 54) que lista y detalla **registros de asistencia** leídos de un JSON local, separando **Servicios → Hooks → Componentes → Pantallas**. El origen de los datos se puede cambiar por una API real modificando solo `src/services/asistenciaService.js`.

## Ejecutar

```bash
npm install
npx expo start      # QR para Expo Go · a = emulador Android · w = navegador
```

## Estructura

```
├── App.js                          Navegación (lista → detalle)
├── src/
│   ├── data/mockData.json          Colecciones "fichas" y "registrosAsistencia"
│   ├── services/asistenciaService.js   fetchFichas · fetchRegistros(fichaId) · fetchRegistroById(id)
│   ├── hooks/useAsyncData.js       data / loading / error / reload
│   ├── hooks/useAsistencia.js      useFichas · useRegistros · useRegistro
│   ├── components/                 RegistroItem · StatusBadge · LoadingIndicator · EmptyState · ErrorBanner
│   ├── screens/                    ListaScreen · DetalleScreen
│   └── constants/theme.js
└── tests/                          Pruebas E2E (E2-01 a E2-07)
```

## Qué demuestra

- **Lista** con filtro por ficha y búsqueda por nombre, **detalle** del registro con su ficha relacionada (relación 1:N por `fichaId`).
- **Estados de interfaz:** cargando, lista, vacío (ficha sin registros / búsqueda sin resultados) y error con *Reintentar*. En la pantalla de lista hay un botón de demostración para **simular una falla del servicio**.
- **Comunicación:** padre → hijo por props (`item`), hijo → padre por callbacks (`onSelect`).

## Pruebas

```bash
npm run test:e2e   # exporta el build web y ejecuta 7 casos en Chrome (CHROME_PATH si Chrome está en otra ruta)
```

Capturas y resultados en `docs/evidencias/`. Son del build web en Chrome con viewport móvil, no de un dispositivo físico.

## Variables opcionales

`EXPO_PUBLIC_MOCK_LATENCY_MS` (por defecto 600): latencia artificial para ver el estado "cargando".
