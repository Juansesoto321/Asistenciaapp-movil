import React, { useMemo, useState } from 'react';
import { useJustificaciones } from '../../hooks/useData';
import { formatDate, fullName } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import FilterChips from '../../components/FilterChips';
import ListItem from '../../components/ListItem';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const FILTROS = [
  { value: 'todas', label: 'Todas' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'aprobada', label: 'Aprobadas' },
  { value: 'rechazada', label: 'Rechazadas' },
  { value: 'vencida', label: 'Vencidas' },
];

export default function JustificacionesScreen() {
  const { data, loading, error, reload } = useJustificaciones();
  const [filtro, setFiltro] = useState('todas');
  const lista = data ?? [];
  const visibles = useMemo(() => (filtro === 'todas' ? lista : lista.filter((j) => j.estado === filtro)), [lista, filtro]);

  return (
    <Screen title="Justificaciones" subtitle="Solicitudes de los aprendices" testID="pantalla-justificaciones" onRefresh={reload}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={lista.length === 0} emptyTitle="No hay justificaciones" emptyMessage="Cuando un aprendiz envíe un soporte, aparecerá aquí.">
        <FilterChips options={FILTROS} value={filtro} onChange={setFiltro} />
        {visibles.length === 0 ? (
          <EmptyState title="Sin resultados" message="No hay solicitudes con ese estado." />
        ) : (
          visibles.map((j) => (
            <ListItem
              key={j.id_justificacion}
              testID="justificacion-item"
              title={fullName(j)}
              subtitle={`Ficha ${j.numero_ficha} · Ausencia del ${formatDate(j.fecha)}`}
              meta={j.tipo ? `${j.tipo}${j.descripcion ? ` — ${j.descripcion}` : ''}` : 'Sin soporte enviado'}
              right={<StatusBadge estado={j.estado} />}
            />
          ))
        )}
      </DataState>
    </Screen>
  );
}
