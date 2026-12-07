import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

const TONES = {
  Presente: [colors.success, colors.successBg],
  Tardanza: [colors.warn, colors.warnBg],
  Ausente: [colors.danger, colors.dangerBg],
  Justificada: [colors.info, colors.infoBg],
};

export default function StatusBadge({ estado }) {
  const [fg, bg] = TONES[estado] || [colors.muted, colors.neutralBg];
  return <View style={[styles.badge, { backgroundColor: bg }]}><Text style={[styles.text, { color: fg }]}>{estado}</Text></View>;
}
const styles = StyleSheet.create({ badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }, text: { fontSize: 12, fontWeight: '700' } });
