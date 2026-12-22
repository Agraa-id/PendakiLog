import * as Notifications from "expo-notifications";
import { useContext, useEffect, useRef, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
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

export default function LocalNotificationsScreen() {
  const { darkMode } = useContext(ThemeContext);
  const [scheduledId, setScheduledId] = useState<string | null>(null);
  const latestNotificationId = useRef<string | null>(null);

  const theme = {
    bg: darkMode ? "#0f172a" : "#f8fafc",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#f8fafc" : "#0f172a",
    muted: darkMode ? "#94a3b8" : "#64748b",
    border: darkMode ? "#334155" : "#cbd5e1",
  };

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    return () => {
      if (latestNotificationId.current) {
        void Notifications.cancelScheduledNotificationAsync(
          latestNotificationId.current,
        ).catch(() => undefined);
      }
    };
  }, []);

  const sendInstantNotification = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "PendakiLog",
          body: "Peringatan pendakian instan berhasil ditampilkan.",
          sound: "default",
          data: { screen: "/home", mission: "instant" },
        },
        trigger: null,
      });
    } catch (error) {
      Alert.alert(
        "Gagal mengirim notifikasi",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

  const scheduleFiveSecondNotification = async () => {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Pengingat Pendakian",
          body: "Persiapkan perlengkapan pendakianmu.",
          sound: "default",
          data: { screen: "/home", mission: "daily-reminder" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          repeats: false,
        },
      });

      latestNotificationId.current = id;
      setScheduledId(id);
    } catch (error) {
      Alert.alert(
        "Gagal menjadwalkan notifikasi",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

  const completeMissionAndCancelAlert = async () => {
    if (!latestNotificationId.current) {
      Alert.alert("Tidak ada peringatan", "Jadwalkan notifikasi terlebih dahulu.");
      return;
    }

    await Notifications.cancelScheduledNotificationAsync(
      latestNotificationId.current,
    );
    latestNotificationId.current = null;
    setScheduledId(null);
    Alert.alert("Selesai", "Peringatan terjadwal berhasil dibatalkan.");
  };

  const clearAllNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    latestNotificationId.current = null;
    setScheduledId(null);
    await Notifications.dismissAllNotificationsAsync();
  };

  if (Platform.OS === "web") {
    return (
      <View
        style={{
          alignItems: "center",
          backgroundColor: theme.bg,
          flex: 1,
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            alignItems: "center",
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: 20,
            borderWidth: 1,
            maxWidth: 440,
            padding: 24,
          }}
        >
          <Text style={{ color: theme.text, fontSize: 20, fontWeight: "800" }}>
            Pengingat di aplikasi
          </Text>
          <Text
            style={{
              color: theme.muted,
              fontSize: 14,
              lineHeight: 21,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            Pengingat menggunakan notifikasi perangkat dan tersedia di aplikasi
            Android/iOS. Halaman web ini tetap bisa dipakai untuk mengelola
            catatan gunung.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 20, gap: 12 }}
    >
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: "700" }}>
        Pengingat Pendakian
      </Text>
      <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19 }}>
        Ini adalah uji notifikasi perangkat. Untuk demo, pengingat akan muncul
        lima detik setelah dijadwalkan.
      </Text>

      <View
        style={{
          backgroundColor: theme.card,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 12,
          padding: 16,
          gap: 12,
        }}
      >
        <Pressable
          style={{ backgroundColor: "#16a34a", borderRadius: 10, padding: 14 }}
          onPress={sendInstantNotification}
        >
          <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
            Kirim Tes Notifikasi
          </Text>
        </Pressable>

        <Pressable
          style={{ backgroundColor: "#2563eb", borderRadius: 10, padding: 14 }}
          onPress={scheduleFiveSecondNotification}
        >
          <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
            Uji Pengingat 5 Detik
          </Text>
        </Pressable>

        <Pressable
          style={{ backgroundColor: "#b45309", borderRadius: 10, padding: 14 }}
          onPress={completeMissionAndCancelAlert}
        >
          <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
            Batalkan Peringatan Terakhir
          </Text>
        </Pressable>

        <Pressable
          style={{ backgroundColor: "#dc2626", borderRadius: 10, padding: 14 }}
          onPress={clearAllNotifications}
        >
          <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
            Hapus Semua Peringatan
          </Text>
        </Pressable>
      </View>

      <Text style={{ color: theme.muted }}>
        {scheduledId ? "Pengingat uji coba sudah dijadwalkan." : ""}
      </Text>
    </ScrollView>
  );
}
