# AsistenciaApp · App móvil 📱

App **nativa** (React Native + Expo) para acceso móvil a **AsistenciaApp**.
Pantallas mínimas:

1. **Login** contra el backend de AsistenciaApp.
2. **Home** con mensaje de ingreso exitoso y datos del usuario.
3. **Cerrar sesión**.

La sesión se guarda en el dispositivo e incluye un campo **⚙ Servidor** para
apuntar al backend (Wi-Fi local o túnel) sin editar código.

> **Nota:** este repositorio es **solo el cliente móvil**. Necesita el backend de
> AsistenciaApp corriendo (Node/Express + PostgreSQL) para poder iniciar sesión.
> Endpoint usado: `POST /api/auth/login` → `{ token, usuario }`.

---

## Requisitos

- [Node.js 18+](https://nodejs.org)
- App **Expo Go** en el celular (Play Store / App Store), actualizada.
- Proyecto en **Expo SDK 54**.

## Cómo ejecutar

```bash
# 1. Instalar dependencias
npm install

# 2a. Arrancar (misma Wi-Fi que el PC)
npm start
#     …escanea el QR con Expo Go

# 2b. …o con túnel público (para escanear desde cualquier red)
npm run tunnel
```

Al abrir la app, toca **⚙ Servidor** y pon la dirección de tu backend:

- **Misma Wi-Fi:** `http://IP_DE_TU_PC:4000` (en Windows: `ipconfig` → IPv4).
- **Remoto:** la URL pública (https) de un túnel al puerto 4000 del backend.

Inicia con una cuenta demo, p. ej. **admin@sena.edu.co / Admin123\***.

> La dirección por defecto está en `App.js` (constante `API_POR_DEFECTO`).

---

## Estructura

```
asistenciaapp-movil/
├── App.js            # Login + Home + Cerrar sesión (todo el código)
├── index.js          # Punto de entrada de Expo
├── app.json          # Configuración de la app (nombre, íconos)
├── assets/           # Íconos y splash
├── package.json
└── .gitignore
```

## Tecnologías

- Expo SDK 54 · React Native 0.81 · React 19
- `@react-native-async-storage/async-storage` (guardar sesión)

---

SENA · Análisis y Desarrollo de Software · 2026
