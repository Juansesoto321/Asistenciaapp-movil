import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, ROL_LABEL } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { usePerfil } from '../../hooks/useData';
import { getSettings } from '../../config/settings';
import { fullName, initials } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import Button from '../../components/Button';

function Row({ label, value, last }) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || '—'}</Text>
    </View>
  );
}

export default function PerfilScreen() {
  const { user, signOut } = useAuth();
  const { data, loading, error, reload } = usePerfil();
  const perfil = data || user;
  const { dataMode, apiUrl } = getSettings();

  return (
    <Screen title="Mi perfil" subtitle={ROL_LABEL[user.rol]} testID="pantalla-perfil" onRefresh={reload}>
      <View style={styles.avatarBox}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{initials(user)}</Text></View>
        <Text style={styles.name} testID="perfil-nombre">{fullName(user)}</Text>
      </View>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={false}>
        <View style={styles.card}>
          <Row label="Correo" value={perfil.correo} />
          <Row label="Documento" value={perfil.documento} />
          <Row label="Teléfono" value={perfil.telefono} />
          <Row label="Rol" value={ROL_LABEL[user.rol]} />
          <Row label="Origen de datos" value={dataMode === 'mock' ? 'Simulado (Fase 1)' : apiUrl} last />
        </View>
      </DataState>
      <Button title="Cerrar sesión" variant="danger" testID="btn-cerrar-sesion" onPress={() => signOut()} style={{ marginTop: 20 }} />
      <Text style={styles.version}>AsistenciaApp Móvil · MVP v1.0.0</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarBox: { alignItems: 'center', marginBottom: 16 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.brand, fontSize: 28, fontWeight: '800' },
  name: { marginTop: 10, fontSize: 18, fontWeight: '800', color: colors.text },
  card: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 13 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { color: colors.muted, fontSize: 14 },
  value: { color: colors.text, fontSize: 14, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
  version: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 18 },
});
