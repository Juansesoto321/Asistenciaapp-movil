import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useMiHistorial } from '../../hooks/useData';
import { formatDate } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import SummaryCard from '../../components/SummaryCard';
import SectionTitle from '../../components/SectionTitle';
import ListItem from '../../components/ListItem';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

export default function HomeAprendizScreen({ navigation }) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useMiHistorial();
  const resumen = data?.resumen;
  const ficha = data?.fichas?.find((f) => f.id_ficha === data.id_ficha);
  const bajoMinimo = resumen && resumen.total > 0 && resumen.porcentaje < resumen.minimo;

  return (
    <Screen title={`Hola, ${user.nombres}`} subtitle={ficha ? `Ficha ${ficha.numero_ficha}` : 'Aprendiz'} testID="pantalla-inicio-aprendiz" onRefresh={reload} refreshing={false}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={!resumen || resumen.total === 0} emptyTitle="Aún no tienes registros de asistencia" emptyMessage="Cuando tu instructor inicie una clase y marques asistencia, aparecerá aquí.">
        {resumen ? (
          <>
            <View style={styles.row}>
              <SummaryCard label="Presentes" value={resumen.presentes} tone={colors.success} testID="resumen-presentes" />
              <SummaryCard label="Tardanzas" value={resumen.tardanzas} tone={colors.warn} testID="resumen-tardanzas" />
              <SummaryCard label="Ausencias" value={resumen.ausencias} tone={colors.danger} testID="resumen-ausencias" />
            </View>
            <View style={[styles.row, { marginTop: 10 }]}>
              <SummaryCard label="Justificadas" value={resumen.justificadas} tone={colors.info} />
              <SummaryCard label="Asistencia" value={`${resumen.porcentaje} %`} tone={bajoMinimo ? colors.danger : colors.success} testID="resumen-porcentaje" />
            </View>
            {bajoMinimo ? (
              <View style={styles.warn}><Text style={styles.warnText}>Tu asistencia está por debajo del mínimo exigido ({resumen.minimo} %).</Text></View>
            ) : null}

            <SectionTitle>Últimos registros</SectionTitle>
            {data.detalle.slice(0, 3).map((d) => (
              <ListItem key={d.fecha} testID="registro-reciente" title={formatDate(d.fecha)} subtitle={d.competencia} meta={d.hora ? `Marcación ${d.hora}` : 'Sin marcación'} right={<StatusBadge estado={d.estado} />} />
            ))}
            <Button title="Ver historial completo" variant="secondary" testID="btn-ver-historial" onPress={() => navigation.navigate('Asistencia')} style={{ marginTop: 6 }} />
          </>
        ) : null}
      </DataState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  warn: { backgroundColor: colors.warnBg, borderRadius: radius.md, padding: 12, marginTop: 12 },
  warnText: { color: colors.warn, fontSize: 13, fontWeight: '600' },
});
