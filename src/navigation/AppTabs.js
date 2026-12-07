import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { TABS_BY_ROLE } from './tabsConfig';

const Tab = createBottomTabNavigator();

export default function AppTabs() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const tabs = TABS_BY_ROLE[user.rol] || TABS_BY_ROLE.aprendiz;
  return (
    <Tab.Navigator
      key={user.rol}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarIcon: () => null,
        tabBarIconStyle: { display: 'none' },
        tabBarStyle: { height: 56 + insets.bottom, paddingBottom: insets.bottom + 6, paddingTop: 6, borderTopColor: colors.border },
      }}
    >
      {tabs.map((t) => (
        <Tab.Screen key={t.name} name={t.name} component={t.component} options={{ tabBarLabel: t.label || t.name, tabBarButtonTestID: `tab-${t.name}` }} />
      ))}
    </Tab.Navigator>
  );
}
