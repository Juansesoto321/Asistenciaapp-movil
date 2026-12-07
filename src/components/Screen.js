import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';

/** Contenedor estándar de pantalla: encabezado (título/subtítulo) + cuerpo con scroll. */
export default function Screen({ title, subtitle, children, onRefresh, refreshing = false, testID, headerShown = true }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root} testID={testID}>
      {headerShown ? (
        <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      ) : null}
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> : undefined}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { backgroundColor: colors.ink, paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: colors.brand, marginTop: 2, fontWeight: '600' },
  body: { padding: 16, paddingBottom: 32 },
});
