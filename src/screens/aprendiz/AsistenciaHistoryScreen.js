import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useMiHistorial } from '../../hooks/useData';
import { formatDate } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import FilterChips from '../../components/FilterChips';
import ListItem from '../../components/ListItem';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const FILTROS = [
  { value: 'todos', label: 'Todos' },
  { value: 'presente', label: 'Presente' },
  { value: 'tardanza', label: 'Tardanza' },
  { value: 'ausente', label: 'Ausente' },
  { value: 'justificada', label: 'Justificada' },
];

export default function AsistenciaHistoryScreen() {
  const { data, loading, error, reload } = useMiHistorial();
  const [filtro, setFiltro] = useState('todos');
  const registros = data?.detalle ?? [];
  const visibles = useMemo(() => (filtro === 'todos' ? registros : registros.filter((r) => r.estado === filtro)), [registros, filtro]);

  return (
    <Screen title="Mi asistencia" subtitle="Historial por clase" testID="pantalla-historial" onRefresh={reload}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={registros.length === 0} emptyTitle="Sin registros de asistencia" emptyMessage="Todavía no hay clases registradas para tu ficha.">
        <FilterChips options={FILTROS} value={filtro} onChange={setFiltro} />
        {visibles.length === 0 ? (
          <EmptyState title="Sin resultados" message="No hay registros con el estado seleccionado." />
        ) : (
          <View>
            {visibles.map((r) => (
              <ListItem
                key={r.fecha}
                testID="registro-asistencia"
                title={formatDate(r.fecha)}
                subtitle={`${r.competencia} · ${r.hora_inicio}–${r.hora_fin}`}
                meta={[r.hora ? `Marcación ${r.hora}` : 'Sin marcación', r.estado_soporte ? `Soporte: ${r.estado_soporte}` : null].filter(Boolean).join(' · ')}
                right={<StatusBadge estado={r.estado} />}
              />
            ))}
          </View>
        )}
      </DataState>
    </Screen>
  );
}
