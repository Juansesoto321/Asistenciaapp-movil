import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../../constants/theme';
import { useSeguimiento } from '../../hooks/useData';
import { percent } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import SummaryCard from '../../components/SummaryCard';
import SectionTitle from '../../components/SectionTitle';
import ListItem from '../../components/ListItem';

export default function SeguimientoScreen() {
  const { data, loading, error, reload } = useSeguimiento();
  const e = data?.estadisticas;
  const r = data?.resumen;
  return (
    <Screen title="Seguimiento" subtitle="Indicadores de asistencia" testID="pantalla-seguimiento" onRefresh={reload}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={!r || r.por_ficha.length === 0} emptyTitle="Sin indicadores todavía" emptyMessage="Aún no hay clases cerradas para calcular el seguimiento.">
        {e && r ? (
          <>
            <View style={styles.row}>
              <SummaryCard label="Fichas activas" value={e.fichas_activas} />
              <SummaryCard label="Aprendices" value={e.aprendices_activos} />
              <SummaryCard label="Sesiones hoy" value={e.sesiones_hoy} />
            </View>
            <View style={[styles.row, { marginTop: 10 }]}>
              <SummaryCard label="Promedio de asistencia" value={percent(e.promedio_asistencia)} tone={e.promedio_asistencia < r.minimo ? colors.danger : colors.success} testID="seg-promedio" />
              <SummaryCard label="Mínimo exigido" value={`${r.minimo} %`} />
            </View>

            <SectionTitle>Asistencia por ficha</SectionTitle>
            {r.por_ficha.map((f) => (
              <ListItem key={f.id_ficha} testID="seg-ficha" title={`Ficha ${f.numero_ficha}`} subtitle={`${f.clases} clases · ${f.ausencias} ausencias · ${f.tardanzas} tardanzas`}
                right={<Text style={[styles.pct, { color: f.porcentaje < r.minimo ? colors.danger : colors.success }]}>{f.porcentaje} %{f.porcentaje < r.minimo ? '\nbajo mínimo' : ''}</Text>} />
            ))}

            <SectionTitle>Aprendices bajo el mínimo</SectionTitle>
            {r.bajo_minimo.length === 0 ? (
              <View style={styles.ok}><Text style={styles.okText}>Ningún aprendiz está por debajo del mínimo.</Text></View>
            ) : (
              r.bajo_minimo.map((a) => (
                <ListItem key={`${a.id_usuario}-${a.id_ficha}`} testID="seg-aprendiz" title={a.aprendiz} subtitle={`Ficha ${a.numero_ficha} · ${a.ausencias} ausencias en ${a.clases} clases`} right={<Text style={[styles.pct, { color: colors.danger }]}>{a.porcentaje} %</Text>} />
              ))
            )}
          </>
        ) : null}
      </DataState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  pct: { fontSize: 15, fontWeight: '800', textAlign: 'right' },
  ok: { backgroundColor: colors.successBg, borderRadius: radius.md, padding: 12 },
  okText: { color: colors.success, fontSize: 13, fontWeight: '600' },
});
