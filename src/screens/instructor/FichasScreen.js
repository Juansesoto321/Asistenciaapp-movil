import React from 'react';
import { useFichas } from '../../hooks/useData';
import { percent } from '../../utils/formatters';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import ListItem from '../../components/ListItem';
import StatusBadge from '../../components/StatusBadge';

/** Lista de fichas. Sirve para instructor (las suyas) y para coordinación (todas). */
export default function FichasScreen({ navigation }) {
  const { data, loading, error, reload } = useFichas();
  return (
    <Screen title="Fichas" subtitle="Grupos de formación" testID="pantalla-fichas" onRefresh={reload}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={!data || data.length === 0} emptyTitle="No hay fichas para mostrar" emptyMessage="No tienes fichas asignadas por ahora.">
        {(data || []).map((f) => (
          <ListItem
            key={f.id_ficha}
            testID="ficha-item"
            title={`Ficha ${f.numero_ficha}`}
            subtitle={`${f.programa} · Jornada ${f.jornada}`}
            meta={`${f.total_aprendices} aprendices · Asistencia ${percent(f.porcentaje_asistencia)}`}
            right={<StatusBadge estado={f.estado} />}
            onPress={() => navigation.getParent().navigate('DetalleFicha', { ficha: f })}
          />
        ))}
      </DataState>
    </Screen>
  );
}
