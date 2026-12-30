import '../global.css';

import React, { useEffect } from 'react';
import { Image, View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  ChakraPetch_600SemiBold,
  ChakraPetch_700Bold,
} from '@expo-google-fonts/chakra-petch';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import { ErrorState, Screen } from '@/components/ui';
import { SessionProvider, useSession } from '@/context/SessionContext';
import { COLORS } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

function SplashFallback() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.bg,
      }}
    >
      <Image
        source={require('../../assets/splash-icon.png')}
        style={{ width: 160, height: 160 }}
        resizeMode="contain"
        accessibilityLabel="Carregando"
      />
    </View>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { isAuthenticated, isHydrating, initError, retryInit } = useSession();
  const ready = fontsReady && !isHydrating;

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  if (initError) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-5">
          <View className="w-full max-w-[440px]">
            <ErrorState
              cardTitle="INICIALIZAÇÃO"
              title="Falha ao iniciar o app"
              message={initError}
              onRetry={retryInit}
            />
          </View>
        </View>
      </Screen>
    );
  }

  if (!ready) {
    return <SplashFallback />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.bg },
        animation: 'fade',
      }}
    >
      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="exercises" />
        <Stack.Screen name="workouts" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && __DEV__}>
        <Stack.Screen name="vitrine" />
      </Stack.Protected>

      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ChakraPetch_600SemiBold,
    ChakraPetch_700Bold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  return (
    <SafeAreaProvider>
      <SessionProvider>
        <StatusBar style="light" />
        <RootNavigator fontsReady={fontsReady} />
      </SessionProvider>
    </SafeAreaProvider>
  );
}
