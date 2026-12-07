import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../constants/theme';

/** Estado "sin información": evita pantallas en blanco cuando la lista llega vacía. */
export default function EmptyState({ title = 'Sin información', message }) {
  return (
    <View style={styles.box} testID="estado-vacio">
      <View style={styles.mark}><Text style={styles.markText}>—</Text></View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  mark: { width: 56, height: 56, borderRadius: radius.pill, backgroundColor: colors.neutralBg, alignItems: 'center', justifyContent: 'center' },
  markText: { fontSize: 26, color: colors.muted },
  title: { marginTop: 14, fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center' },
  message: { marginTop: 6, fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
});
