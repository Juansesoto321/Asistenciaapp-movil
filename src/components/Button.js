import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius } from '../constants/theme';

const VARIANTS = {
  primary: { bg: colors.brand, fg: colors.ink, border: colors.brand },
  secondary: { bg: colors.card, fg: colors.ink, border: colors.border },
  danger: { bg: colors.card, fg: colors.danger, border: colors.danger },
};

/** Botón reutilizable. Recibe todo por props; no contiene lógica de negocio. */
export default function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, testID, style }) {
  const v = VARIANTS[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive }}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: v.bg, borderColor: v.border },
        pressed && { opacity: 0.85 },
        inactive && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={v.fg} /> : <Text style={[styles.text, { color: v.fg }]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 48, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  text: { fontSize: 16, fontWeight: '700' },
});
