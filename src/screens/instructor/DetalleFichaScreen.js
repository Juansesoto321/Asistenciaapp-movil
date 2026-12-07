import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useMatriculas } from '../../hooks/useData';
import { fullName, percent } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import SummaryCard from '../../components/SummaryCard';
import SectionTitle from '../../components/SectionTitle';
import ListItem from '../../components/ListItem';

/** Recibe la ficha por params (padre -> hijo) y consulta sus aprendices con un hook. */
export default function DetalleFichaScreen({ route }) {
  const { ficha } = route.params;
  const { data, loading, error, reload } = useMatriculas(ficha.id_ficha);
  return (
    <Screen headerShown={false} title="" testID="pantalla-detalle-ficha" onRefresh={reload}>
      <Text style={styles.title}>Ficha {ficha.numero_ficha}</Text>
      <Text style={styles.sub}>{ficha.programa} · Jornada {ficha.jornada} · Periodo {ficha.periodo}</Text>
      <Text style={styles.sub}>Instructor: {ficha.instructor}</Text>
      <View style={styles.row}>
        <SummaryCard label="Aprendices" value={ficha.total_aprendices} />
        <SummaryCard label="Clases" value={ficha.total_clases} />
        <SummaryCard label="Asistencia" value={percent(ficha.porcentaje_asistencia)} tone={colors.success} />
      </View>
      <SectionTitle>Aprendices matriculados</SectionTitle>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={!data || data.length === 0} emptyTitle="Sin aprendices matriculados" emptyMessage="Esta ficha todavía no tiene matrículas activas.">
        {(data || []).map((m) => (
          <ListItem key={m.id_matricula} testID="aprendiz-ficha" title={fullName(m)} subtitle={`Documento ${m.documento}`} meta={`Matrícula ${m.estado}`} />
        ))}
      </DataState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, marginTop: 3 },
  row: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
