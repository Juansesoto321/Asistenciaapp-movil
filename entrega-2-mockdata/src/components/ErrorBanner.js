import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export default function ErrorBanner({ message, onRetry }) {
  return (
    <View style={styles.box} testID="estado-error" accessibilityRole="alert">
      <Text style={styles.title}>No pudimos cargar la información</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Pressable testID="btn-reintentar" accessibilityRole="button" onPress={onRetry} style={styles.btn}>
          <Text style={styles.btnText}>Reintentar</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  box: { backgroundColor: colors.dangerBg, borderRadius: 12, padding: 16, marginVertical: 12 },
  title: { fontSize: 15, fontWeight: '800', color: colors.danger },
  message: { fontSize: 14, color: colors.danger, marginTop: 6, lineHeight: 20 },
  btn: { marginTop: 14, borderWidth: 1.5, borderColor: colors.danger, borderRadius: 12, minHeight: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  btnText: { color: colors.danger, fontWeight: '700', fontSize: 15 },
});
