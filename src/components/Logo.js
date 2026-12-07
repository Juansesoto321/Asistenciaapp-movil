import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../constants/theme';

/** Marca de AsistenciaApp dibujada con vistas (sin imágenes ni emojis): anillos de huella. */
export default function Logo({ size = 72 }) {
  const ring = (ratio, color, width) => ({
    position: 'absolute',
    width: size * ratio,
    height: size * ratio,
    borderRadius: (size * ratio) / 2,
    borderWidth: width,
    borderColor: color,
  });
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: size / 3 }]} accessibilityRole="image" accessibilityLabel="Logo AsistenciaApp">
      <View style={ring(0.78, colors.brand, 3)} />
      <View style={ring(0.54, colors.brand, 3)} />
      <View style={ring(0.3, colors.brand, 3)} />
      <Text style={[styles.dot, { fontSize: size * 0.14 }]}>●</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  dot: { color: colors.brand },
});
