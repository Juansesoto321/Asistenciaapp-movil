import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useSesionesHoy } from '../../hooks/useData';
import Screen from '../../components/Screen';
import DataState from '../../components/DataState';
import ListItem from '../../components/ListItem';
import StatusBadge from '../../components/StatusBadge';

export default function HomeInstructorScreen({ navigation }) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useSesionesHoy();

  return (
    <Screen title={`Hola, ${user.nombres}`} subtitle="Clases de hoy" testID="pantalla-inicio-instructor" onRefresh={reload}>
      <DataState loading={loading} error={error} onRetry={reload} isEmpty={!data || data.length === 0} emptyTitle="No tienes clases programadas hoy" emptyMessage="Cuando haya un horario para hoy aparecerá aquí.">
        {(data || []).map((c) => (
          <ListItem
            key={c.id_horario}
            testID="clase-hoy"
            title={`Ficha ${c.numero_ficha} · Ambiente ${c.numero_ambiente}`}
            subtitle={`${c.hora_inicio} – ${c.hora_fin} · ${c.matriculados} aprendices`}
            meta={c.id_sesion ? `Presentes ${c.presentes} · Tardanzas ${c.tardanzas} · Ausentes ${c.ausentes} · Justificadas ${c.justificadas}` : 'La sesión aún no se ha iniciado'}
            right={<StatusBadge estado={c.estado_sesion || 'sin_iniciar'} />}
            onPress={c.id_sesion ? () => navigation.getParent().navigate('DetalleSesion', { idSesion: c.id_sesion, titulo: `Ficha ${c.numero_ficha}` }) : undefined}
          />
        ))}
        <View><Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Toca una sesión en curso para ver la asistencia por aprendiz.</Text></View>
      </DataState>
    </Screen>
  );
}
