import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors } from '../constants/theme';

export default function SectionTitle({ children }) {
  return <Text style={styles.t} accessibilityRole="header">{children}</Text>;
}
const styles = StyleSheet.create({ t: { fontSize: 15, fontWeight: '800', color: colors.text, marginTop: 18, marginBottom: 10 } });
