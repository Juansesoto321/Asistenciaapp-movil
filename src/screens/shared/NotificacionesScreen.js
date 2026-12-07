import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useNotificaciones } from '../../hooks/useData';
import { marcarLeida } from '../../services/notificacionService';
import { formatDateTime } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import ListItem from '../../components/ListItem';

export default function NotificacionesScreen() {
  const { data, loading, error, reload } = useNotificaciones();
  const [leidas, setLeidas] = useState([]); // ids marcados como leídos en esta pantalla

  async function onOpen(n) {
    if (n.leida || leidas.includes(n.id_notificacion)) return;
    setLeidas((prev) => [...prev, n.id_notificacion]); // callback hijo -> padre: actualiza la UI al instante
    try {
      await marcarLeida(n.id_notificacion);
    } catch {
      setLeidas((prev) => prev.filter((id) => id !== n.id_notificacion)); // si falla, se revierte
    }
  }

  return (
    <Screen title="Avisos" subtitle="Novedades de asistencia" testID="pantalla-notificaciones" onRefresh={reload}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={!data || data.length === 0} emptyTitle="No tienes notificaciones" emptyMessage="Aquí verás novedades sobre tu asistencia y justificaciones.">
        {(data || []).map((n) => {
          const unread = !n.leida && !leidas.includes(n.id_notificacion);
          return (
            <ListItem
              key={n.id_notificacion}
              testID={unread ? 'notificacion-nueva' : 'notificacion-leida'}
              title={n.titulo}
              subtitle={n.mensaje}
              meta={formatDateTime(n.creado_en)}
              right={unread ? <View style={styles.dotWrap}><View style={styles.dot} /><Text style={styles.dotText}>Nueva</Text></View> : null}
              onPress={() => onOpen(n)}
            />
          );
        })}
      </DataState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dotWrap: { alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand, marginBottom: 2 },
  dotText: { fontSize: 11, fontWeight: '700', color: colors.brandDark },
});
