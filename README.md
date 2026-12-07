# AsistenciaApp Móvil

Aplicación móvil (React Native + Expo SDK 54) para consultar la asistencia académica de **AsistenciaApp SENA** desde el celular. Es el complemento móvil de la plataforma web y biométrica de control de asistencia.

Proyecto del componente **Desarrollo Móvil** · Tecnólogo en Análisis y Desarrollo de Software (ADSO) · Ficha 3311983 · VI trimestre · SENA CGMLTI.

**Autores:** Juan Sebastian Soto Moreno, Julian Felipe Becerra Villalobos, Julieth Camila Peña Mahecha, Yordan Hernando Mendez Beltran.
**Instructor:** Jesús Ropero Barbosa.

> **Estado honesto del proyecto.** La app funciona con datos simulados (JSON local) y también tiene implementada la capa para hablar con el backend real. Las pruebas y capturas se hicieron con el build web de Expo en Chrome (viewport móvil), y el modo "API real" se probó contra un servidor de contrato (stub), **no** contra el backend real con PostgreSQL. Ver la sección [Qué está verificado y qué no](#qué-está-verificado-y-qué-no).

---

## Contenido del repositorio

| Ruta | Entrega | Qué es |
|---|---|---|
| `/` (raíz) | Entrega 3 | **AsistenciaApp Móvil (MVP)**: login, navegación por rol, historial, fichas, sesiones, justificaciones, avisos, seguimiento y perfil. |
| `entrega-2-mockdata/` | Entrega 2 | App independiente que consume un **JSON simulado** a través de Servicios → Hooks → Componentes → Pantallas. |
| `docs/diagramas/` | 1, 2 y 3 | Diagramas Mermaid (`.mmd`) y sus PNG: arquitectura, flujos, secuencia y comunicación. |
| `docs/evidencias/` | 3 | Capturas reales de las pruebas CP-01 a CP-10, `resultados-e2e.json` y la salida de las pruebas. |
| `entrega-2-mockdata/docs/evidencias/` | 2 | Capturas y resultados de las pruebas E2-01 a E2-07. |
| `tests/` | 3 | Pruebas E2E con Playwright + Chrome y servidor de contrato (`stub-api.mjs`). |

La **Entrega 1** (refactorización) se documenta en el Word entregable: el caso real es el paso de un `App.js` monolítico de 429 líneas (primer commit de este repositorio) a la arquitectura por capas actual.

## Requisitos

- Node.js 20 o superior y npm.
- Para verla en el celular: la app **Expo Go** (Android/iOS) y que el celular y el PC estén en la misma red Wi-Fi.
- Para el emulador: Android Studio con un dispositivo virtual (opcional).
- Para las pruebas E2E: Google Chrome o Chromium instalado.

## Instalación y ejecución

```bash
git clone -b entrega-desarrollo-movil https://github.com/Juansesoto321/Asistenciaapp-movil.git
cd Asistenciaapp-movil
npm install
cp .env.example .env        # opcional; en Windows: copy .env.example .env
npx expo start
```

Luego:

- **Celular:** escanea el código QR con Expo Go (Android) o con la cámara (iOS). Si la red bloquea la conexión, usa `npm run tunnel`.
- **Emulador Android:** presiona `a` en la terminal de Expo (o `npm run android`).
- **Navegador (vista móvil):** presiona `w` (o `npm run web`) y abre las herramientas de desarrollo en modo dispositivo.

### Entrega 2 (Mock Data)

```bash
cd entrega-2-mockdata
npm install
npx expo start
```

## Modos de datos

La app lee sus datos a través de la capa `src/services/`. Un único interruptor decide el origen:

| Modo | Origen de los datos | Cómo activarlo |
|---|---|---|
| `mock` (por defecto) | JSON locales en `src/data/mock/` con latencia simulada | `EXPO_PUBLIC_DATA_MODE=mock` o el panel **Conexión** de la pantalla de ingreso |
| `api` | Backend real de AsistenciaApp (Node/Express + PostgreSQL) | `EXPO_PUBLIC_DATA_MODE=api` y `EXPO_PUBLIC_API_URL=http://<ip-del-backend>:4000` |

Variables (archivo `.env`, ver `.env.example`; **no subas tu `.env` al repositorio**):

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `EXPO_PUBLIC_DATA_MODE` | `mock` | `mock` o `api` |
| `EXPO_PUBLIC_API_URL` | `http://10.0.2.2:4000` | URL del backend. `10.0.2.2` es el PC visto desde el emulador de Android; desde un celular físico usa la IP de tu PC en la red. |
| `EXPO_PUBLIC_MOCK_LATENCY_MS` | `450` | Latencia artificial del modo `mock` (para ver el estado "cargando"). |

### Cuentas de demostración

En modo `mock`, la pantalla de ingreso muestra botones de **cuentas de demostración** (Aprendiz, Instructor, Coordinador y un Aprendiz sin registros) que rellenan el formulario. Son datos ficticios definidos en `src/data/mock/usuarios.json`; la contraseña de demostración es una credencial simulada que solo existe en `src/config/config.js` y **no** corresponde a ninguna cuenta real. En modo `api` las credenciales se validan siempre en el servidor.

## Funcionalidades (MVP)

- **Autenticación:** formulario con validación en cliente, sesión persistida en almacenamiento seguro y cierre de sesión.
- **Navegación por rol** (React Navigation: stack + pestañas inferiores):
  - Aprendiz: Inicio, Asistencia, Avisos, Perfil.
  - Instructor: Inicio, Fichas, Justificaciones, Avisos, Perfil (+ detalle de ficha y de sesión).
  - Coordinador / programador: Seguimiento, Fichas, Avisos, Perfil (+ detalle de ficha y de sesión).
- **Historial de asistencia** del aprendiz con resumen y filtro por estado.
- **Supervisión** de fichas y sesiones del día con el estado de cada aprendiz.
- **Justificaciones** (consulta con filtro por estado) y **avisos**.
- **Estados de interfaz** en todas las consultas: cargando, vacío y error con botón *Reintentar*.

## Arquitectura

```
src/
├── components/   UI reutilizable (Button, Input, ListItem, StatusBadge, DataState, …)
├── screens/      Pantallas por rol: auth/, aprendiz/, instructor/, coordinador/, shared/
├── navigation/   RootNavigator, AppTabs y tabsConfig (pestañas por rol)
├── context/      AuthContext (usuario, rol, signIn, signOut)
├── hooks/        useAsyncData (data/loading/error/reload) y hooks de datos por recurso
├── services/     apiClient + un servicio por recurso (modo mock o api)
├── storage/      secureStorage (SecureStore en móvil, localStorage en web)
├── config/       config.js y settings.js (modo de datos y URL)
├── data/mock/    JSON simulados con la misma forma que las respuestas del backend
├── constants/    theme.js (paleta oficial #0c0d0d / #28ca69)
└── utils/        validators.js y formatters.js
```

Regla de dependencias: `screens → hooks → services → (mock JSON | apiClient → backend)`. Las pantallas no conocen el origen de los datos; cambiar de `mock` a `api` no modifica hooks, componentes ni pantallas. Los diagramas están en `docs/diagramas/`.

### Endpoints del backend que consume el modo `api`

Verificados contra el código fuente del backend (`backend/src/rutas/*.js` del repositorio `asistenciaapp-sena`; ese backend no publica Swagger).

| Método | Ruta | Uso | Roles |
|---|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión (`{ correo, contrasena }` → `{ token, usuario }`) | Público |
| GET | `/api/auth/perfil` | Perfil del usuario autenticado | Autenticado |
| GET | `/api/reportes/mi-historial` | Historial y resumen del aprendiz | aprendiz |
| GET | `/api/fichas` | Fichas | Autenticado |
| GET | `/api/fichas/:id/matriculas` | Aprendices de una ficha | instructor, coordinación |
| GET | `/api/sesiones/hoy` | Clases del día | instructor, coordinador, programador |
| GET | `/api/sesiones/:id` | Detalle de una sesión | instructor, coordinador, programador |
| GET | `/api/justificaciones` | Bandeja de justificaciones | instructor, coordinador, programador |
| GET | `/api/notificaciones` | Avisos del usuario | Autenticado |
| PATCH | `/api/notificaciones/:id/leida` | Marcar un aviso como leído | Autenticado |
| GET | `/api/reportes/estadisticas` y `/api/reportes/resumen` | Seguimiento | instructor, coordinador, programador |

Los errores del backend llegan como `{ "mensaje": "…" }`; el cliente los normaliza en `ApiError` (tipos `network`, `timeout` y `http`). Un `401` cierra la sesión local.

## Pruebas

Las pruebas E2E abren el build web de la app en Chrome con viewport móvil (390×844) y verifican los casos CP-01 a CP-10 de la matriz del documento, guardando una captura por escenario.

```bash
npm run test:e2e
```

- Compila el build web (`dist/`) con latencia visible y ejecuta `tests/e2e.test.mjs`.
- Si Chrome no está en `/usr/bin/google-chrome`, define `CHROME_PATH`. En Windows (PowerShell):
  `$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"; npm run test:e2e`
- Salida: `docs/evidencias/capturas/*.png` y `docs/evidencias/resultados-e2e.json`.
- Los casos del modo API usan `tests/stub-api.mjs`, un servidor que reproduce el **contrato** de los endpoints de arriba con los mismos JSON de `src/data/mock/`.

La Entrega 2 tiene sus propias pruebas (E2-01 a E2-07): `cd entrega-2-mockdata && npm run test:e2e`.

## Qué está verificado y qué no

| Verificado | Cómo |
|---|---|
| Flujos de las pantallas (CP-01 a CP-10) en modo simulado | Pruebas E2E automáticas en Chrome, 10/10 aprobadas |
| Cliente HTTP (login, 401, errores de red, reintento) en modo API | Pruebas E2E contra el servidor de contrato `stub-api.mjs` |
| Entrega 2 (E2-01 a E2-07) | Pruebas E2E automáticas, 7/7 aprobadas |

| Pendiente de verificar por el equipo | Por qué |
|---|---|
| Ejecución en Expo Go y en el emulador Android | Las evidencias se generaron con el build web, no en un dispositivo |
| Modo `api` contra el backend real | Requiere el backend en marcha con PostgreSQL y datos reales |
| Almacenamiento seguro nativo (`expo-secure-store`) | En web se usa `localStorage`; en el celular usa el llavero cifrado del sistema |

## Seguridad

- No hay contraseñas, llaves ni tokens reales en el código ni en el repositorio. El archivo `.env` está en `.gitignore`.
- El token de sesión se guarda con `expo-secure-store` en el celular. Las contraseñas **nunca** se almacenan.
- La URL del servidor es configurable; el valor por defecto apunta al emulador, no a una máquina real.

## Fase 2 (siguientes pasos)

Probar el modo `api` con el backend real, justificaciones con cambio de estado, notificaciones push y exportación de reportes. Ver el Product Backlog (EP-05 y EP-06) en el documento.
