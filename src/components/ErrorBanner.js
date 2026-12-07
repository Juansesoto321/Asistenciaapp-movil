import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../constants/theme';
import Button from './Button';

/** Muestra un error y, si se pasa `onRetry`, el botón "Reintentar" (RNFM-07). */
export default function ErrorBanner({ message, onRetry }) {
  return (
    <View style={styles.box} testID="estado-error" accessibilityRole="alert">
      <Text style={styles.title}>No pudimos cargar la información</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? <Button title="Reintentar" variant="danger" onPress={onRetry} testID="btn-reintentar" style={{ marginTop: 14 }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.dangerBg, borderRadius: radius.md, padding: 16, marginVertical: 12 },
  title: { fontSize: 15, fontWeight: '800', color: colors.danger },
  message: { fontSize: 14, color: colors.danger, marginTop: 6, lineHeight: 20 },
});
