import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'expo';
export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
  backgroundColor: '#1A1A22',
  borderTopColor: '#2A2A35',
  height: Platform.OS === 'web' ? 78 : 68 + insets.bottom,
  paddingBottom: Platform.OS === 'web' ? 18 : (insets.bottom > 0 ? insets.bottom : 10),
  paddingTop: 8,
},
tabBarItemStyle: {
  height: 52,
  justifyContent: 'center',
  alignItems: 'center',
  paddingVertical: 2,
},
tabBarLabelStyle: {
  fontSize: 12,
  fontWeight: '600',
  lineHeight: 15,
},
        tabBarActiveTintColor: '#7d00f1',
        tabBarInactiveTintColor: '#8E8E9E',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Treinos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="barbell" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="atributos"
        options={{
          title: 'Atributos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="stats-chart" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
