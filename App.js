import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ── Configuración ────────────────────────────────────────────────
// Base del backend de AsistenciaApp (puerto 4000). Para Wi-Fi local usa la IP
// del PC; para acceso remoto, la URL del túnel. Se puede cambiar desde el app.
const API_POR_DEFECTO = "http://10.15.10.35:4000";
const CLAVE_API = "asistenciaapp.api";
const CLAVE_SESION = "asistenciaapp.sesion";

const ATAJOS = [
  { etiqueta: "Wi-Fi local (PC)", url: "http://10.15.10.35:4000" },
  { etiqueta: "Emulador Android", url: "http://10.0.2.2:4000" },
];

const COLOR = {
  marca: "#0b6b3a",
  marcaOsc: "#095a30",
  marcaClaro: "#e6f4ec",
  texto: "#1a1a1a",
  suave: "#6b7280",
  borde: "#d7dbe0",
  fondo: "#f4f6f8",
  tarjeta: "#ffffff",
  error: "#b91c1c",
  errorBg: "#fdecec",
};

export default function App() {
  const [listo, setListo] = useState(false);       // terminó de cargar el estado guardado
  const [sesion, setSesion] = useState(null);       // { token, usuario }
  const [apiBase, setApiBase] = useState(API_POR_DEFECTO);

  // Cargar sesión + servidor guardados al abrir.
  useEffect(() => {
    (async () => {
      try {
        const [api, ses] = await Promise.all([
          AsyncStorage.getItem(CLAVE_API),
          AsyncStorage.getItem(CLAVE_SESION),
        ]);
        if (api) setApiBase(api);
        if (ses) setSesion(JSON.parse(ses));
      } catch {}
      setListo(true);
    })();
  }, []);

  const iniciarSesion = useCallback(async (datos) => {
    setSesion(datos);
    try {
      await AsyncStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
    } catch {}
  }, []);

  const cerrarSesion = useCallback(async () => {
    setSesion(null);
    try {
      await AsyncStorage.removeItem(CLAVE_SESION);
    } catch {}
  }, []);

  const guardarApi = useCallback(async (url) => {
    setApiBase(url);
    try {
      await AsyncStorage.setItem(CLAVE_API, url);
    } catch {}
  }, []);

  if (!listo) {
    return (
      <SafeAreaView style={[estilos.raiz, estilos.centro]}>
        <ActivityIndicator size="large" color={COLOR.marca} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.raiz}>
      <StatusBar barStyle="light-content" backgroundColor={COLOR.marcaOsc} />
      {sesion ? (
        <Home sesion={sesion} onCerrar={cerrarSesion} />
      ) : (
        <Login apiBase={apiBase} onApiBase={guardarApi} onEntrar={iniciarSesion} />
      )}
    </SafeAreaView>
  );
}

// ── Pantalla de Login ────────────────────────────────────────────
function Login({ apiBase, onApiBase, onEntrar }) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [configAbierta, setConfigAbierta] = useState(false);
  const [borradorApi, setBorradorApi] = useState(apiBase);

  const normalizar = (v) => {
    let u = (v || "").trim();
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "http://" + u;
    return u.replace(/\/+$/, "");
  };

  async function enviar() {
    if (!correo.trim() || !contrasena) {
      setError("Escribe tu correo y contraseña.");
      return;
    }
    setError(null);
    setCargando(true);
    try {
      const resp = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: correo.trim(), contrasena }),
      });
      const datos = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(datos.mensaje || "No se pudo iniciar sesión.");
      }
      onEntrar(datos); // { token, usuario }
    } catch (e) {
      const esRed = e instanceof TypeError || /network|fetch/i.test(e.message);
      setError(
        esRed
          ? `No se pudo conectar con el servidor (${apiBase}). Revisa la dirección en ⚙ y que el backend esté encendido.`
          : e.message
      );
    } finally {
      setCargando(false);
    }
  }

  function guardarConfig() {
    const limpia = normalizar(borradorApi);
    if (limpia) onApiBase(limpia);
    setConfigAbierta(false);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={estilos.scrollLogin}
        keyboardShouldPersistTaps="handled"
      >
        <View style={estilos.tarjeta}>
          <Text style={estilos.logo}>🫆</Text>
          <Text style={estilos.h1}>AsistenciaApp</Text>
          <Text style={estilos.subtitulo}>
            Control de asistencia con huella digital · SENA
          </Text>

          {error && (
            <View style={estilos.alerta}>
              <Text style={estilos.alertaTxt}>{error}</Text>
            </View>
          )}

          <Text style={estilos.label}>Correo institucional</Text>
          <TextInput
            style={estilos.input}
            value={correo}
            onChangeText={setCorreo}
            placeholder="usuario@soy.sena.edu.co"
            placeholderTextColor={COLOR.suave}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />

          <Text style={estilos.label}>Contraseña</Text>
          <TextInput
            style={estilos.input}
            value={contrasena}
            onChangeText={setContrasena}
            placeholder="••••••••"
            placeholderTextColor={COLOR.suave}
            secureTextEntry
            onSubmitEditing={enviar}
          />

          <TouchableOpacity
            style={[estilos.btnPrimario, cargando && estilos.btnDeshab]}
            onPress={enviar}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={estilos.btnPrimarioTxt}>Iniciar sesión</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setBorradorApi(apiBase);
              setConfigAbierta((v) => !v);
            }}
          >
            <Text style={estilos.enlaceConfig}>⚙ Servidor: {apiBase}</Text>
          </TouchableOpacity>

          {configAbierta && (
            <View style={estilos.config}>
              <TextInput
                style={estilos.input}
                value={borradorApi}
                onChangeText={setBorradorApi}
                placeholder="http://10.15.10.35:4000"
                placeholderTextColor={COLOR.suave}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              <View style={estilos.chips}>
                {ATAJOS.map((a) => (
                  <TouchableOpacity
                    key={a.url}
                    style={estilos.chip}
                    onPress={() => setBorradorApi(a.url)}
                  >
                    <Text style={estilos.chipTxt}>{a.etiqueta}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={estilos.btnSecundario} onPress={guardarConfig}>
                <Text style={estilos.btnSecundarioTxt}>Guardar dirección</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={estilos.pie}>
          Cuenta demo: admin@sena.edu.co · Admin123*
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── Pantalla Home ────────────────────────────────────────────────
function Home({ sesion, onCerrar }) {
  const u = sesion.usuario || {};
  const nombre = [u.nombres, u.apellidos].filter(Boolean).join(" ") || u.correo;
  const iniciales =
    (u.nombres?.[0] || "") + (u.apellidos?.[0] || "") || (u.correo?.[0] || "?");

  return (
    <View style={estilos.homeRaiz}>
      <View style={estilos.homeTop}>
        <View style={estilos.avatar}>
          <Text style={estilos.avatarTxt}>{iniciales.toUpperCase()}</Text>
        </View>
        <Text style={estilos.homeTitulo}>¡Ingreso exitoso!</Text>
        <Text style={estilos.homeBienvenida}>Bienvenido, {nombre}</Text>

        <View style={estilos.homeCard}>
          <Fila etiqueta="Nombre" valor={nombre} />
          <Fila etiqueta="Correo" valor={u.correo} />
          <Fila etiqueta="Rol" valor={cap(u.rol)} ultima />
        </View>
      </View>

      <TouchableOpacity style={estilos.btnCerrar} onPress={onCerrar}>
        <Text style={estilos.btnCerrarTxt}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

function Fila({ etiqueta, valor, ultima }) {
  return (
    <View style={[estilos.fila, !ultima && estilos.filaBorde]}>
      <Text style={estilos.filaEtq}>{etiqueta}</Text>
      <Text style={estilos.filaVal}>{valor || "—"}</Text>
    </View>
  );
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

// ── Estilos ──────────────────────────────────────────────────────
const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: COLOR.fondo },
  centro: { alignItems: "center", justifyContent: "center" },

  // Login
  scrollLogin: { flexGrow: 1, justifyContent: "center", padding: 22 },
  tarjeta: {
    backgroundColor: COLOR.tarjeta,
    borderRadius: 18,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  logo: { fontSize: 44, textAlign: "center" },
  h1: {
    fontSize: 26,
    fontWeight: "800",
    color: COLOR.texto,
    textAlign: "center",
    marginTop: 4,
  },
  subtitulo: {
    fontSize: 13,
    color: COLOR.suave,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 18,
  },
  label: { fontSize: 13, fontWeight: "600", color: COLOR.texto, marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: COLOR.borde,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLOR.texto,
    backgroundColor: "#fff",
  },
  btnPrimario: {
    backgroundColor: COLOR.marca,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 22,
  },
  btnDeshab: { opacity: 0.7 },
  btnPrimarioTxt: { color: "#fff", fontSize: 16, fontWeight: "700" },
  alerta: {
    backgroundColor: COLOR.errorBg,
    borderRadius: 10,
    padding: 12,
    marginBottom: 4,
  },
  alertaTxt: { color: COLOR.error, fontSize: 13, lineHeight: 18 },
  enlaceConfig: {
    color: COLOR.suave,
    fontSize: 12,
    textAlign: "center",
    marginTop: 16,
  },
  config: { marginTop: 12, gap: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: COLOR.marcaClaro,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipTxt: { color: COLOR.marca, fontSize: 12, fontWeight: "600" },
  btnSecundario: {
    backgroundColor: "#f1f3f5",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  btnSecundarioTxt: { color: COLOR.texto, fontSize: 14, fontWeight: "600" },
  pie: { textAlign: "center", color: COLOR.suave, fontSize: 12, marginTop: 20 },

  // Home
  homeRaiz: { flex: 1, padding: 22, justifyContent: "space-between" },
  homeTop: { alignItems: "center", marginTop: 40 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLOR.marca,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  avatarTxt: { color: "#fff", fontSize: 32, fontWeight: "800" },
  homeTitulo: { fontSize: 24, fontWeight: "800", color: COLOR.marca },
  homeBienvenida: { fontSize: 16, color: COLOR.texto, marginTop: 6, textAlign: "center" },
  homeCard: {
    backgroundColor: COLOR.tarjeta,
    borderRadius: 16,
    padding: 4,
    marginTop: 26,
    width: "100%",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  fila: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  filaBorde: { borderBottomWidth: 1, borderBottomColor: "#eef0f2" },
  filaEtq: { color: COLOR.suave, fontSize: 14 },
  filaVal: { color: COLOR.texto, fontSize: 15, fontWeight: "600", flexShrink: 1, textAlign: "right" },
  btnCerrar: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: COLOR.marca,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
  },
  btnCerrarTxt: { color: COLOR.marca, fontSize: 16, fontWeight: "700" },
});
