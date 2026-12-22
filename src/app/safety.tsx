import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useContext, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
} from "react-native";
import { ThemeContext } from "../contexts/ThemeContext";

export default function SafetyScreen() {
  const { darkMode } = useContext(ThemeContext);
  const [sharing, setSharing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const theme = {
    background: darkMode ? "#0f172a" : "#f4f7f1",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#f8fafc" : "#172b22",
    muted: darkMode ? "#94a3b8" : "#68796e",
    border: darkMode ? "#334155" : "#e2eae0",
  };

  const shareEmergencyLocation = async () => {
    setSharing(true);
    setFeedback(null);
    setError(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        throw new Error(
          "Izin lokasi belum diberikan. Aktifkan lokasi atau hubungi basecamp secara langsung.",
        );
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = currentLocation.coords;
      const coordinates = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
      const mapLink = `https://maps.google.com/?q=${latitude},${longitude}`;
      const message = [
        "SOS PendakiLog - Saya membutuhkan bantuan saat pendakian.",
        `Posisi GPS terakhir: ${coordinates}`,
        `Peta: ${mapLink}`,
        "Mohon hubungi saya dan petugas basecamp.",
      ].join("\n");

      if (Platform.OS === "web") {
        await Clipboard.setStringAsync(message);
        setFeedback(
          "Pesan SOS dan titik GPS disalin. Tempelkan ke chat basecamp atau kontak tepercaya, lalu kirim.",
        );
        return;
      }

      const result = await Share.share({
        title: "SOS PendakiLog",
        message,
      });
      setFeedback(
        result.action === Share.sharedAction
          ? "Menu berbagi dibuka. Pilih kontak basecamp atau orang tepercaya, lalu pastikan pesan terkirim."
          : "Menu berbagi ditutup. Pesan SOS belum dikirim.",
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : String(caughtError),
      );
    } finally {
      setSharing(false);
    }
  };

  const guidance = [
    {
      icon: "clipboard-outline",
      title: "Sebelum berangkat",
      description:
        "Daftar di basecamp, sampaikan rute dan perkiraan waktu kembali, serta simpan nomor petugas dan kontak darurat.",
    },
    {
      icon: "navigate-outline",
      title: "Bagikan posisi",
      description:
        "Kirim titik GPS ke basecamp atau kontak tepercaya. Tombol SOS PendakiLog membagikan satu titik saat ini, bukan pelacakan langsung.",
    },
    {
      icon: "warning-outline",
      title: "Saat keadaan darurat",
      description:
        "Cari tempat yang aman bila memungkinkan, hubungi petugas basecamp atau layanan darurat setempat, dan hemat baterai.",
    },
  ] as const;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        alignSelf: "center",
        gap: 14,
        maxWidth: 760,
        padding: 20,
        paddingBottom: 28,
        width: "100%",
      }}
    >
      <View>
        <Text style={{ color: theme.text, fontSize: 25, fontWeight: "800" }}>
          Keselamatan & Darurat
        </Text>
        <Text style={{ color: theme.muted, fontSize: 14, lineHeight: 20, marginTop: 5 }}>
          Panduan singkat dan alat untuk menyiapkan pesan bantuan.
        </Text>
      </View>

      <View
        style={{
          backgroundColor: darkMode ? "#3a2024" : "#fff1ef",
          borderColor: darkMode ? "#71353d" : "#f2c4bd",
          borderRadius: 16,
          borderWidth: 1,
          padding: 15,
        }}
      >
        <Text
          style={{
            color: darkMode ? "#ffd3cd" : "#8f231b",
            fontSize: 13,
            fontWeight: "800",
          }}
        >
          SOS tidak terkirim otomatis
        </Text>
        <Text
          style={{
            color: darkMode ? "#f4c9c4" : "#7c3932",
            fontSize: 12,
            lineHeight: 18,
            marginTop: 5,
          }}
        >
          PendakiLog mengambil satu titik GPS lalu membuka menu berbagi (atau
          menyalin pesan di web). Pilih penerima basecamp/kontak tepercaya dan
          kirim sendiri. Fitur ini bukan layanan tanggap darurat.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={sharing}
        onPress={() => void shareEmergencyLocation()}
        style={{
          alignItems: "center",
          backgroundColor: "#b42318",
          borderRadius: 16,
          flexDirection: "row",
          gap: 10,
          justifyContent: "center",
          opacity: sharing ? 0.75 : 1,
          padding: 16,
        }}
      >
        {sharing ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Ionicons name="radio-outline" size={21} color="#ffffff" />
        )}
        <Text style={{ color: "#ffffff", fontSize: 15, fontWeight: "800" }}>
          {sharing
            ? "Menyiapkan lokasi..."
            : Platform.OS === "web"
              ? "Salin pesan SOS + lokasi"
              : "Bagikan pesan SOS + lokasi"}
        </Text>
      </Pressable>

      {error ? (
        <Text
          accessibilityRole="alert"
          style={{ color: "#b42318", fontSize: 13, lineHeight: 19 }}
        >
          {error}
        </Text>
      ) : null}
      {feedback ? (
        <Text
          accessibilityRole="status"
          style={{ color: theme.text, fontSize: 13, lineHeight: 19 }}
        >
          {feedback}
        </Text>
      ) : null}

      {guidance.map((item) => (
        <View
          key={item.title}
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: 16,
            borderWidth: 1,
            flexDirection: "row",
            gap: 12,
            padding: 16,
          }}
        >
          <Ionicons name={item.icon} size={22} color="#1c5d43" />
          <View style={{ flex: 1, gap: 5 }}>
            <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>
              {item.title}
            </Text>
            <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19 }}>
              {item.description}
            </Text>
          </View>
        </View>
      ))}

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/device-access")}
        style={{
          alignItems: "center",
          borderColor: theme.border,
          borderRadius: 14,
          borderWidth: 1,
          flexDirection: "row",
          gap: 8,
          justifyContent: "center",
          padding: 13,
        }}
      >
        <Ionicons name="compass-outline" size={18} color="#1c5d43" />
        <Text style={{ color: theme.text, fontWeight: "700" }}>
          Buka kompas dan fitur perangkat
        </Text>
      </Pressable>
    </ScrollView>
  );
}
