import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import LoadingIndicator from '../components/LoadingIndicator';
import LoginScreen from '../screens/auth/LoginScreen';
import DetalleFichaScreen from '../screens/instructor/DetalleFichaScreen';
import DetalleSesionScreen from '../screens/instructor/DetalleSesionScreen';
import AppTabs from './AppTabs';
import { DETAIL_ROLES } from './tabsConfig';

const Stack = createNativeStackNavigator();

/**
 * Navegación raíz condicionada por la sesión:
 *  - sin usuario  -> solo existe la pila de autenticación (Login);
 *  - con usuario  -> pestañas del rol + pantallas de detalle si su rol las permite.
 */
export default function RootNavigator() {
  const { status, user } = useAuth();
  if (status === 'loading') return <LoadingIndicator label="Abriendo AsistenciaApp…" />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerTintColor: colors.ink, headerBackTitle: 'Atrás' }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
            {DETAIL_ROLES.includes(user.rol) ? (
              <>
                <Stack.Screen name="DetalleFicha" component={DetalleFichaScreen} options={{ title: 'Detalle de ficha' }} />
                <Stack.Screen name="DetalleSesion" component={DetalleSesionScreen} options={{ title: 'Detalle de sesión' }} />
              </>
            ) : null}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
