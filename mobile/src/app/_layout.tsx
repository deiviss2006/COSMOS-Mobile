import {
  Stack,
  usePathname,
} from "expo-router";

import { useEffect } from "react";

import * as SplashScreen from "expo-splash-screen";

import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { View } from "react-native";

import {
  SafeAreaProvider,
} from "react-native-safe-area-context";

import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";

import {
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
} from "@expo-google-fonts/ibm-plex-mono";

import { color } from "../design/theme";

import {
  NavigationDock,
} from "../ui/NavigationDock";

import {
  MotionPreferenceProvider,
} from "../ui/MotionPreference";

import {
  AppPreferencesProvider,
} from "../ui/AppPreferences";

void SplashScreen.preventAutoHideAsync().catch(() => {});
export default function Layout() {
  const pathname = usePathname();

  const isBattle =
    pathname === "/odyssey/battle";

  const [fontsLoaded, fontError] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
  });

  useEffect(() => {
  if (fontsLoaded || fontError) {
    void SplashScreen.hideAsync().catch(() => {});
  }
}, [fontsLoaded, fontError]);

if (!fontsLoaded && !fontError) {
  return null;
}

  return (
    <SafeAreaProvider>
      <AppPreferencesProvider>
        <MotionPreferenceProvider>
          <StatusBar
            style="light"
            hidden={isBattle}
          />

          <View
            style={{
              flex: 1,
              backgroundColor: color.void,
            }}
          >
            <Stack
              screenOptions={{
                headerStyle: {
                  backgroundColor: color.void,
                },

                headerTintColor: color.text,

                headerShadowVisible: false,

                headerTitleStyle: {
                  fontFamily: fontsLoaded
                    ? "IBMPlexMono_500Medium"
                    : "monospace",

                  fontSize: 15,
                },

                headerShown: false,

                animation: "fade",

                contentStyle: {
                  backgroundColor: color.void,
                },
              }}
            >
              <Stack.Screen name="index" />

              <Stack.Screen name="explorer" />

              <Stack.Screen name="laboratory" />

              <Stack.Screen name="odyssey/index" />

              <Stack.Screen
                name="odyssey/battle"
                options={{
                  headerShown: false,
                  animation: "fade",
                  gestureEnabled: false,
                }}
              />

              <Stack.Screen name="archive" />

              <Stack.Screen name="settings" />

              <Stack.Screen name="renderer-probe" />

              <Stack.Screen
                name="credits"
                options={{
                  headerShown: true,
                  title: "Créditos",
                }}
              />
            </Stack>

            {!isBattle && <NavigationDock />}
          </View>
        </MotionPreferenceProvider>
      </AppPreferencesProvider>
    </SafeAreaProvider>
  );
}