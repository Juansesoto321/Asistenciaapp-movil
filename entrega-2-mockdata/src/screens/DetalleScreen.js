import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { useRegistro } from '../hooks/useAsistencia';
import StatusBadge from '../components/StatusBadge';
import LoadingIndicator from '../components/LoadingIndicator';
import ErrorBanner from '../components/ErrorBanner';

function Row({ label, value, last }) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function DetalleScreen({ route }) {
  const { registroId } = route.params; // padre -> hijo: llega el id seleccionado
  const { data, loading, error, reload } = useRegistro(registroId);
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }} testID="pantalla-detalle">
      {loading ? <LoadingIndicator label="Cargando detalle…" /> : null}
      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}
      {data ? (
        <>
          <View style={styles.head}>
            <Text style={styles.name}>{data.registro.aprendizNombre}</Text>
            <StatusBadge estado={data.registro.estado} />
          </View>
          <Text style={styles.section}>Registro</Text>
          <View style={styles.card}>
            <Row label="Código" value={data.registro.id} />
            <Row label="Fecha" value={data.registro.fecha} />
            <Row label="Estado" value={data.registro.estado} />
            <Row label="Observación" value={data.registro.observacion} last />
          </View>
          <Text style={styles.section}>Ficha relacionada (fichaId {data.registro.fichaId})</Text>
          <View style={styles.card}>
            <Row label="Programa" value={data.ficha?.programa ?? '—'} />
            <Row label="Jornada" value={data.ficha?.jornada ?? '—'} />
            <Row label="Trimestre" value={String(data.ficha?.trimestre ?? '—')} />
            <Row label="Instructor líder" value={data.ficha?.instructorLider ?? '—'} last />
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  name: { flex: 1, fontSize: 21, fontWeight: '800', color: colors.text, marginRight: 8 },
  section: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 18, marginBottom: 8 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 13 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { color: colors.muted, fontSize: 14 },
  value: { color: colors.text, fontSize: 14, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
});
