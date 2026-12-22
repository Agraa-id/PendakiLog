import React, { useContext, useEffect, useState } from "react";
import { router, Stack, usePathname } from "expo-router";
import { Platform, Pressable, View } from "react-native";
import * as Notifications from "expo-notifications";
import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import Loading from "../components/Loading";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { ThemeContext } from "../contexts/ThemeContext";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

function routeToMissionScreen(notificationData: Record<string, unknown>) {
  const screen = typeof notificationData.screen === "string"
    ? notificationData.screen
    : "/home";

  if (screen === "/home") {
    router.replace("/home");
    return;
  }

  if (screen === "/push") {
    router.push("/push");
    return;
  }

  if (screen.startsWith("/detail/")) {
    const id = screen.slice("/detail/".length);
    router.push({ pathname: "/detail/[id]", params: { id } });
    return;
  }

  router.replace("/home");
}

function RootNavigator() {
  const { session, loading } = useAuth();
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const pathname = usePathname();
  const isLoginScreen = pathname === "/";

  useEffect(() => {
    if (loading) {
      return;
    }
    if (!session && !isLoginScreen) {
      router.replace("/");
    } else if (session && isLoginScreen) {
      router.replace("/home");
    }
  }, [isLoginScreen, loading, session]);

  if (loading || (!session && !isLoginScreen) || (session && isLoginScreen)) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Loading message="Memeriksa sesi..." />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: darkMode ? "#0f172a" : "#173c32",
          },
          headerTintColor: "#ffffff",
          contentStyle: {
            backgroundColor: darkMode ? "#0f172a" : "#f4f7f1",
          },
          headerRight: () => (
            <Pressable onPress={toggleTheme} style={{ marginRight: 10 }}>
              <Ionicons
                name={darkMode ? "sunny-outline" : "moon-outline"}
                size={22}
                color={darkMode ? "#fde047" : "#d6f186"}
              />
            </Pressable>
          ),
        }}
      >
        <Stack.Screen name="index" options={{ title: "PendakiLog" }} />
        <Stack.Screen name="home" options={{ title: "Gunung Saya" }} />
        <Stack.Screen name="detail/[id]" options={{ title: "Detail Gunung" }} />
        <Stack.Screen name="features" options={{ title: "Fitur Pendaki" }} />
        <Stack.Screen
          name="safety"
          options={{ title: "Keselamatan & Darurat" }}
        />
        <Stack.Screen name="profile" options={{ title: "Profil" }} />
        <Stack.Screen
          name="device-access"
          options={{ title: "Akses Perangkat" }}
        />
        <Stack.Screen name="local" options={{ title: "Pengingat Pendakian" }} />
        <Stack.Screen name="push" options={{ title: "Diagnostik Push" }} />
      </Stack>
      {session ? <BottomNavigation /> : null}
    </View>
  );
}

export default function RootLayout() {
  const [darkMode, setDarkMode] = useState(false);
  const toggleTheme = () => setDarkMode((current) => !current);

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) {
        return;
      }
      const data =
        (response.notification.request.content.data as
          | Record<string, unknown>
          | undefined) ?? {};
      routeToMissionScreen(data);
    });

    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data =
          (response.notification.request.content.data as
            | Record<string, unknown>
            | undefined) ?? {};
        routeToMissionScreen(data);
      });

    const receivedSubscription =
      Notifications.addNotificationReceivedListener(() => {
        // Notifikasi foreground sudah ditangani oleh notification handler.
      });

    return () => {
      responseSubscription.remove();
      receivedSubscription.remove();
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme }}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeContext.Provider>
  );
}
