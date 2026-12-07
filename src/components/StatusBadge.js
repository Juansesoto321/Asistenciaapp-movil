import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../constants/theme';

// Cada estado lleva SIEMPRE texto (no solo color), por accesibilidad.
const TONES = {
  presente: ['Presente', colors.success, colors.successBg],
  tardanza: ['Tardanza', colors.warn, colors.warnBg],
  ausente: ['Ausente', colors.danger, colors.dangerBg],
  justificada: ['Justificada', colors.info, colors.infoBg],
  pendiente: ['Pendiente', colors.warn, colors.warnBg],
  enviada: ['Enviada', colors.info, colors.infoBg],
  aprobada: ['Aprobada', colors.success, colors.successBg],
  rechazada: ['Rechazada', colors.danger, colors.dangerBg],
  vencida: ['Vencida', colors.muted, colors.neutralBg],
  activa: ['En curso', colors.success, colors.successBg],
  cerrada: ['Cerrada', colors.muted, colors.neutralBg],
  sin_iniciar: ['Sin iniciar', colors.muted, colors.neutralBg],
};

export default function StatusBadge({ estado, testID }) {
  const [label, fg, bg] = TONES[estado] || [String(estado || '—'), colors.muted, colors.neutralBg];
  return (
    <View testID={testID} style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '700' },
});
