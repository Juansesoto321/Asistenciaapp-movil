import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export default function LoadingIndicator({ label = 'Cargando registros…' }) {
  return (
    <View style={styles.box} testID="estado-cargando">
      <ActivityIndicator size="large" color={colors.brandDark} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}
const styles = StyleSheet.create({ box: { alignItems: 'center', paddingVertical: 48 }, text: { marginTop: 12, color: colors.muted, fontSize: 14 } });
