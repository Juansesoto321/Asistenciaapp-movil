import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../constants/theme';
import { useFichas, useRegistros } from '../hooks/useAsistencia';
import { getFallaSimulada, setFallaSimulada } from '../services/asistenciaService';
import RegistroItem from '../components/RegistroItem';
import LoadingIndicator from '../components/LoadingIndicator';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';

// ── Capa de PANTALLAS ───────────────────────────────────────────────
// Conecta hooks con componentes y decide qué mostrar: cargando / error / vacío / lista.
export default function ListaScreen({ navigation }) {
  const [fichaId, setFichaId] = useState(null); // estado de la pantalla (padre)
  const [busqueda, setBusqueda] = useState('');
  const [falla, setFalla] = useState(getFallaSimulada());
  const fichas = useFichas();
  const registros = useRegistros(fichaId);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const lista = registros.data || [];
    return q ? lista.filter((r) => r.aprendizNombre.toLowerCase().includes(q)) : lista;
  }, [registros.data, busqueda]);

  const toggleFalla = () => { setFallaSimulada(!falla); setFalla(!falla); };
  const selectedFicha = fichas.data?.find((f) => f.id === fichaId);

  function renderBody() {
    if (registros.loading) return <LoadingIndicator />;
    if (registros.error) return <ErrorBanner message={registros.error.message} onRetry={registros.reload} />;
    if (visibles.length === 0) {
      return busqueda
        ? <EmptyState title="Sin resultados" message={`Ningún aprendiz coincide con “${busqueda}”.`} />
        : <EmptyState title="Esta ficha no tiene registros" message="Aún no se ha registrado asistencia para la ficha seleccionada." />;
    }
    return <FlatList scrollEnabled={false} data={visibles} keyExtractor={(r) => r.id} renderItem={({ item }) => <RegistroItem item={item} onSelect={(r) => navigation.navigate('Detalle', { registroId: r.id })} />} />;
  }

  return (
    <View style={styles.root} testID="pantalla-lista">
      <View style={styles.header}>
        <Text style={styles.title}>Registros de asistencia</Text>
        <Text style={styles.subtitle}>{selectedFicha ? `Ficha ${selectedFicha.id}` : 'Todas las fichas'} · datos simulados (JSON)</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 12 }} contentContainerStyle={{ gap: 8 }}>
          {[{ id: null, label: 'Todas' }, ...(fichas.data || []).map((f) => ({ id: f.id, label: f.id }))].map((o) => (
            <Pressable key={String(o.id)} testID={`ficha-${o.id ?? 'todas'}`} accessibilityRole="button" onPress={() => setFichaId(o.id)} style={[styles.chip, fichaId === o.id && styles.chipActive]}>
              <Text style={[styles.chipText, fichaId === o.id && { color: '#fff' }]}>{o.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <TextInput testID="input-busqueda" accessibilityLabel="Buscar aprendiz" value={busqueda} onChangeText={setBusqueda} placeholder="Buscar aprendiz…" placeholderTextColor={colors.muted} style={styles.search} />
        {renderBody()}
        <View style={styles.tools}>
          <Text style={styles.toolsTitle}>Herramientas de demostración</Text>
          <Pressable testID="btn-simular-error" accessibilityRole="button" onPress={toggleFalla} style={styles.toolBtn}>
            <Text style={styles.toolText}>{falla ? 'Desactivar falla simulada' : 'Simular falla del servicio'}</Text>
          </Pressable>
          <Pressable testID="btn-recargar" accessibilityRole="button" onPress={registros.reload} style={styles.toolBtn}>
            <Text style={styles.toolText}>Recargar datos</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { backgroundColor: colors.ink, paddingTop: 20, paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: colors.brand, marginTop: 2, fontWeight: '600' },
  body: { padding: 16, paddingBottom: 32 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  search: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, backgroundColor: '#fff', fontSize: 15, color: colors.text, marginBottom: 12 },
  tools: { marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border, gap: 8 },
  toolsTitle: { fontSize: 12, fontWeight: '700', color: colors.muted },
  toolBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingVertical: 11, alignItems: 'center', backgroundColor: '#fff' },
  toolText: { fontSize: 13, fontWeight: '600', color: colors.text },
});
