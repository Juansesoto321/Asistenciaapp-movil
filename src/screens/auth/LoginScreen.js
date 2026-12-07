import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getSettings, saveSettings } from '../../config/settings';
import { MOCK_PASSWORD } from '../../config/config';
import { normalizeUrl, validateLogin } from '../../utils/validators';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Logo from '../../components/Logo';

const DEMO = [
  { id: 'aprendiz', label: 'Aprendiz', correo: 'laura.gomez@demo.sena.edu.co' },
  { id: 'instructor', label: 'Instructor', correo: 'marta.vargas@demo.sena.edu.co' },
  { id: 'coordinador', label: 'Coordinador', correo: 'coordinador@demo.sena.edu.co' },
  { id: 'sin-registros', label: 'Aprendiz sin registros', correo: 'carlos.rios@demo.sena.edu.co' },
];

export default function LoginScreen() {
  const { signIn, notice } = useAuth();
  const insets = useSafeAreaInsets();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showConn, setShowConn] = useState(false);
  const [settings, setSettings] = useState(getSettings());
  const [draftUrl, setDraftUrl] = useState(settings.apiUrl);
  const isMock = settings.dataMode === 'mock';

  async function onSubmit() {
    const invalid = validateLogin(correo, contrasena); // CP-02: se valida ANTES de llamar a cualquier servicio
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signIn(correo, contrasena);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  async function changeMode(dataMode) {
    setSettings(await saveSettings({ dataMode }));
    setError(null);
  }

  async function saveUrl() {
    const apiUrl = normalizeUrl(draftUrl);
    if (!apiUrl) return;
    setSettings(await saveSettings({ apiUrl }));
    setDraftUrl(apiUrl);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 24 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <Logo />
          <Text style={styles.h1}>AsistenciaApp</Text>
          <Text style={styles.sub}>Control de asistencia con huella digital · SENA</Text>
        </View>

        <View style={styles.card}>
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          {error ? (
            <View style={styles.alert} testID="login-error" accessibilityRole="alert">
              <Text style={styles.alertText}>{error}</Text>
            </View>
          ) : null}

          <Input label="Correo institucional" testID="input-correo" value={correo} onChangeText={setCorreo} placeholder="usuario@soy.sena.edu.co" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
          <Input label="Contraseña" testID="input-contrasena" style={{ marginTop: 12 }} value={contrasena} onChangeText={setContrasena} placeholder="••••••••" secureTextEntry onSubmitEditing={onSubmit} />
          <Button title="Ingresar" testID="btn-ingresar" onPress={onSubmit} loading={loading} style={{ marginTop: 20 }} />

          {isMock ? (
            <View style={styles.demo}>
              <Text style={styles.demoTitle}>Cuentas de demostración (datos simulados)</Text>
              <View style={styles.chips}>
                {DEMO.map((d) => (
                  <Pressable key={d.id} testID={`demo-${d.id}`} accessibilityRole="button" style={styles.chip} onPress={() => { setCorreo(d.correo); setContrasena(MOCK_PASSWORD); setError(null); }}>
                    <Text style={styles.chipText}>{d.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <Pressable testID="btn-conexion" accessibilityRole="button" onPress={() => setShowConn((v) => !v)}>
            <Text style={styles.link}>Conexión: {isMock ? 'datos simulados' : settings.apiUrl}</Text>
          </Pressable>

          {showConn ? (
            <View style={styles.conn}>
              <View style={styles.segment}>
                {[['mock', 'Datos simulados'], ['api', 'API real']].map(([mode, label]) => (
                  <Pressable key={mode} testID={`modo-${mode}`} accessibilityRole="button" accessibilityState={{ selected: settings.dataMode === mode }} onPress={() => changeMode(mode)} style={[styles.segBtn, settings.dataMode === mode && styles.segActive]}>
                    <Text style={[styles.segText, settings.dataMode === mode && styles.segTextActive]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
              {!isMock ? (
                <>
                  <Input testID="input-url" label="Dirección del servidor" value={draftUrl} onChangeText={setDraftUrl} placeholder="http://10.0.2.2:4000" autoCapitalize="none" autoCorrect={false} keyboardType="url" style={{ marginTop: 12 }} />
                  <Button title="Guardar dirección" testID="btn-guardar-url" variant="secondary" onPress={saveUrl} style={{ marginTop: 10 }} />
                </>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  scroll: { flexGrow: 1, padding: 22, paddingBottom: 40 },
  brand: { alignItems: 'center', marginBottom: 24 },
  h1: { fontSize: 28, fontWeight: '800', color: '#fff', marginTop: 14 },
  sub: { fontSize: 13, color: colors.brand, marginTop: 4, textAlign: 'center' },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 22 },
  notice: { color: colors.warn, backgroundColor: colors.warnBg, borderRadius: radius.sm, padding: 10, marginBottom: 12, fontSize: 13 },
  alert: { backgroundColor: colors.dangerBg, borderRadius: radius.sm, padding: 12, marginBottom: 14 },
  alertText: { color: colors.danger, fontSize: 13, lineHeight: 18 },
  demo: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border },
  demoTitle: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.brandSoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { color: colors.brandDark, fontSize: 12, fontWeight: '700' },
  link: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 18 },
  conn: { marginTop: 12 },
  segment: { flexDirection: 'row', backgroundColor: colors.neutralBg, borderRadius: radius.md, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: radius.sm },
  segActive: { backgroundColor: colors.ink },
  segText: { fontSize: 13, fontWeight: '600', color: colors.text },
  segTextActive: { color: '#fff' },
});
