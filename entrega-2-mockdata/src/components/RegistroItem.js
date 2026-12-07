import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import StatusBadge from './StatusBadge';

// ── Componente REUTILIZABLE ─────────────────────────────────────────
// Padre -> hijo: recibe `item` por props. Hijo -> padre: avisa con `onSelect(item)`.
export default function RegistroItem({ item, onSelect }) {
  return (
    <Pressable testID="registro-item" accessibilityRole="button" onPress={() => onSelect(item)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.aprendizNombre}</Text>
        <Text style={styles.meta}>{item.fecha} · Ficha {item.fichaId}</Text>
      </View>
      <StatusBadge estado={item.estado} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 10 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.muted, marginTop: 3 },
});
