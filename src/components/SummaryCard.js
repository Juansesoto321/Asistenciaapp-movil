import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../constants/theme';

/** Tarjeta de indicador: valor grande + etiqueta. `tone` colorea el valor. */
export default function SummaryCard({ label, value, tone = colors.text, testID }) {
  return (
    <View style={styles.card} testID={testID} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.value, { color: tone }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 72, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center' },
  value: { fontSize: 24, fontWeight: '800' },
  label: { fontSize: 12, color: colors.muted, marginTop: 2, textAlign: 'center' },
});
