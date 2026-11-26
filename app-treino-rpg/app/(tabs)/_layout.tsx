import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1A1A22',
          borderTopColor: '#2A2A35',
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#A855F7',   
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
