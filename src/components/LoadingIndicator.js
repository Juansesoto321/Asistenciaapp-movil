import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export default function LoadingIndicator({ label = 'Cargando…' }) {
  return (
    <View style={styles.box} testID="estado-cargando" accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.brandDark} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48 },
  text: { marginTop: 12, color: colors.muted, fontSize: 14 },
});
