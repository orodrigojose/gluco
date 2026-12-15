import { Tabs } from 'expo-router';
import { GlucoIcon } from '@/components/GlucoIcon';
import { GLUCO_COLORS } from '@/utils/glucose';

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: GLUCO_COLORS.cobalt,
        tabBarInactiveTintColor: GLUCO_COLORS.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: GLUCO_COLORS.border,
          height: 64,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color }) => (
            <GlucoIcon name="today" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="monthly"
        options={{
          title: 'Mensal',
          tabBarIcon: ({ color }) => (
            <GlucoIcon name="calendar" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="metrics"
        options={{
          title: 'Métricas',
          tabBarIcon: ({ color }) => (
            <GlucoIcon name="chart" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => (
            <GlucoIcon name="profile" size={22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
