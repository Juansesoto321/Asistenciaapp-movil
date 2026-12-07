import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useSesion } from '../../hooks/useData';
import { formatDate, fullName } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import SummaryCard from '../../components/SummaryCard';
import SectionTitle from '../../components/SectionTitle';
import ListItem from '../../components/ListItem';
import StatusBadge from '../../components/StatusBadge';

export default function DetalleSesionScreen({ route }) {
  const { idSesion } = route.params;
  const { data, loading, error, reload } = useSesion(idSesion);
  const cuenta = (estado) => (data?.aprendices || []).filter((a) => a.estado === estado).length;

  return (
    <Screen headerShown={false} title="" testID="pantalla-detalle-sesion" onRefresh={reload}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={!data}>
        {data ? (
          <>
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Ficha {data.numero_ficha}</Text>
                <Text style={styles.sub}>{formatDate(data.fecha)} · {data.hora_inicio}–{data.hora_fin} · Ambiente {data.numero_ambiente}</Text>
              </View>
              <StatusBadge estado={data.estado} />
            </View>
            <View style={styles.row}>
              <SummaryCard label="Presentes" value={cuenta('presente')} tone={colors.success} testID="sesion-presentes" />
              <SummaryCard label="Tardanzas" value={cuenta('tardanza')} tone={colors.warn} />
              <SummaryCard label="Ausentes" value={cuenta('ausente')} tone={colors.danger} />
              <SummaryCard label="Justif." value={cuenta('justificada')} tone={colors.info} />
            </View>
            <SectionTitle>Asistencia por aprendiz</SectionTitle>
            {data.aprendices.map((a) => (
              <ListItem key={a.id_usuario} testID="aprendiz-sesion" title={fullName(a)} subtitle={a.observacion || `Documento ${a.documento}`} meta={a.hora_marca ? `Marcó a las ${a.hora_marca} (${a.metodo})` : 'Sin marcación'} right={<StatusBadge estado={a.estado} />} />
            ))}
          </>
        ) : null}
      </DataState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, marginTop: 3 },
  row: { flexDirection: 'row', gap: 8, marginTop: 14 },
});
