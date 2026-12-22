import * as Clipboard from "expo-clipboard";
import * as Notifications from "expo-notifications";
import { useContext, useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { registerForPushNotificationsAsync } from "../services/notificationService";
import { ThemeContext } from "../contexts/ThemeContext";

export default function PushNotificationsScreen() {
  const { darkMode } = useContext(ThemeContext);
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showTokenDetails, setShowTokenDetails] = useState(false);
  const [registrationError, setRegistrationError] = useState<string | null>(
    null,
  );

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

    let mounted = true;
    const loadExistingToken = async () => {
      try {
        const { status } = await Notifications.getPermissionsAsync();
        if (mounted && status === Notifications.PermissionStatus.GRANTED) {
          const token = await registerForPushNotificationsAsync();
          if (mounted) {
            setExpoPushToken(token);
          }
        }
      } catch (error) {
        if (mounted) {
          setRegistrationError(
            error instanceof Error ? error.message : String(error),
          );
        }
      }
    };
    void loadExistingToken();

    return () => {
      mounted = false;
    };
  }, []);

  const register = async () => {
    try {
      setLoading(true);
      setRegistrationError(null);
      const token = await registerForPushNotificationsAsync();
      setExpoPushToken(token);
      if (!token) {
        Alert.alert("Token tidak tersedia", "Push token belum berhasil dibuat.");
      }
    } catch (error) {
      Alert.alert(
        "Pendaftaran gagal",
        error instanceof Error ? error.message : String(error),
      );
      setRegistrationError(
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setLoading(false);
    }
  };

  const copyToken = async () => {
    if (!expoPushToken) {
      return;
    }
    await Clipboard.setStringAsync(expoPushToken);
    Alert.alert("Disalin", "ExponentPushToken berhasil disalin.");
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
            Push untuk aplikasi mobile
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
            Token push dibuat oleh aplikasi Android/iOS pada perangkat fisik,
            bukan dari browser. Token adalah alamat tujuan teknis untuk
            notifikasi server; token tidak mengirim pesan, lokasi, atau SOS.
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
        Diagnostik Notifikasi Push
      </Text>
      <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19 }}>
        Token adalah alamat tujuan teknis perangkat agar server dapat mengirim
        notifikasi push. Token sendiri tidak mengirim pesan, lokasi, atau SOS.
        Pengiriman push dari server memerlukan konfigurasi EAS.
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
          style={{
            backgroundColor: "#2563eb",
            borderRadius: 10,
            padding: 14,
            opacity: loading ? 0.7 : 1,
          }}
          onPress={register}
          disabled={loading}
        >
          <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
            {loading ? "Mendaftar..." : "Daftar Push Token"}
          </Text>
        </Pressable>

        <Text style={{ color: theme.text, fontWeight: "700" }}>
          {expoPushToken
            ? "Token perangkat berhasil dibuat."
            : "Push belum diaktifkan di perangkat ini."}
        </Text>
        {registrationError ? (
          <Text style={{ color: "#dc2626", fontSize: 13 }}>
            {registrationError}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowTokenDetails((visible) => !visible)}
          style={{ alignSelf: "flex-start", paddingVertical: 6 }}
        >
          <Text style={{ color: "#1c5d43", fontWeight: "700" }}>
            {showTokenDetails ? "Sembunyikan detail teknis" : "Detail teknis"}
          </Text>
        </Pressable>
        {showTokenDetails ? (
          <>
            <Text style={{ color: theme.muted, fontSize: 12 }}>
              Token perangkat hanya untuk pengujian pengiriman push.
            </Text>
            <Text selectable style={{ color: theme.text, fontSize: 12 }}>
              {expoPushToken ?? "Belum ada token. Daftarkan perangkat lebih dulu."}
            </Text>
            <Pressable
              style={{
                backgroundColor: expoPushToken ? "#16a34a" : "#94a3b8",
                borderRadius: 10,
                padding: 12,
              }}
              onPress={copyToken}
              disabled={!expoPushToken}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "700",
                  textAlign: "center",
                }}
              >
                Salin token untuk demo
              </Text>
            </Pressable>
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}
