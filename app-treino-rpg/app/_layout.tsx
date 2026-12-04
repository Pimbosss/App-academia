import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {SafeAreaProvider} from 'react-native-safe-area-context';
export default function RootLayout() {
  return (
    <SafeAreaProvider>
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#121214' },
        }}
      >
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" 
        options={{headerShown: true,
          title: 'Alterar Treino',
          headerTintColor:'white',
          headerBackTitle: 'Voltar',
          contentStyle: { backgroundColor: '#ffffff' }
        }}
        />
        <Stack.Screen name="treino_ativo" />
      </Stack>
    </>
    </SafeAreaProvider>

  );
}
