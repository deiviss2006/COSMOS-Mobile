import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';

import {
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
} from '@expo-google-fonts/ibm-plex-mono';

import { color } from '../design/theme';
import { NavigationDock } from '../ui/NavigationDock';
import { MotionPreferenceProvider } from '../ui/MotionPreference';

export default function Layout() {
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
  });

  return (
    <SafeAreaProvider>
      <MotionPreferenceProvider>
        <StatusBar style="light" />
        <View style={{ flex: 1 }}>
          <Stack
            screenOptions={{
              headerStyle: {
                backgroundColor: color.void,
              },
              headerTintColor: color.text,
              headerShadowVisible: false,
              headerTitleStyle: {
                fontFamily: fontsLoaded
                  ? 'IBMPlexMono_500Medium'
                  : 'monospace',
                fontSize: 15,
              },
              headerShown: false,
              animation: 'fade',
              contentStyle: {
                backgroundColor: color.void,
              },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="explorer" />
            <Stack.Screen name="laboratory" />
            <Stack.Screen name="odyssey" />
            <Stack.Screen name="archive" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="renderer-probe" />
            <Stack.Screen name="credits" options={{ headerShown: true, title: 'Créditos' }} />
          </Stack>
          <NavigationDock />
        </View>
      </MotionPreferenceProvider>
    </SafeAreaProvider>
  );
}