import { Platform } from 'expo';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
export default function RootLayout() {

  useEffect(() => {
  if (Platform.OS === 'web') {
    document.documentElement.style.backgroundColor = '#121214';
    document.body.style.backgroundColor = '#121214';
    document.body.style.height = '100dvh';
    document.body.style.overflow = 'hidden';

    const root = document.getElementById('root');
    if (root) {
      root.style.height = '100dvh';
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', '#121214');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = '#121214';
      document.head.appendChild(meta);
    }
  }
}, []);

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
