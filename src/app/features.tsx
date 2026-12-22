import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useContext } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { ThemeContext } from "../contexts/ThemeContext";

const FEATURES = [
  {
    title: "Keselamatan & Darurat",
    description: "Panduan persiapan, bantuan darurat, dan berbagi titik GPS.",
    href: "/safety",
    icon: "warning-outline",
  },
  {
    title: "Pengingat pendakian",
    description: "Coba notifikasi pengingat di perangkat yang mendukung.",
    href: "/local",
    icon: "notifications-outline",
  },
  {
    title: "Sensor & perangkat",
    description: "Cek kompas, lokasi, kamera, dan dokumen perangkat.",
    href: "/device-access",
    icon: "compass-outline",
  },
] as const;

export default function FeaturesScreen() {
  const { darkMode } = useContext(ThemeContext);
  const theme = {
    background: darkMode ? "#0f172a" : "#f4f7f1",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#f8fafc" : "#172b22",
    muted: darkMode ? "#94a3b8" : "#68796e",
    border: darkMode ? "#334155" : "#e2eae0",
  };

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
      <View style={{ marginBottom: 4 }}>
        <Text style={{ color: theme.text, fontSize: 25, fontWeight: "800" }}>
          Fitur Pendaki
        </Text>
        <Text style={{ color: theme.muted, fontSize: 14, marginTop: 5 }}>
          Panduan keselamatan dan alat bantu sebelum memulai perjalanan.
        </Text>
      </View>

      {Platform.OS === "web" ? (
        <View
          style={{
            backgroundColor: "#fff7e6",
            borderColor: "#f1d59a",
            borderRadius: 16,
            borderWidth: 1,
            padding: 14,
          }}
        >
          <Text style={{ color: "#79531a", fontSize: 13, lineHeight: 19 }}>
            SOS di web menyalin pesan dan titik GPS untuk kamu kirim sendiri.
            Pengingat sistem dan sensor perlu dicoba dari aplikasi mobile.
          </Text>
        </View>
      ) : null}

      {FEATURES.map((feature) => {
        return (
          <Pressable
            key={feature.href}
            accessibilityRole="button"
            onPress={() => router.push(feature.href)}
            style={{
              alignItems: "center",
              backgroundColor: theme.card,
              borderColor: theme.border,
              borderRadius: 18,
              borderWidth: 1,
              flexDirection: "row",
              gap: 14,
              padding: 16,
            }}
          >
            <View
              style={{
                alignItems: "center",
                backgroundColor: darkMode ? "#274538" : "#eaf2e9",
                borderRadius: 14,
                height: 48,
                justifyContent: "center",
                width: 48,
              }}
            >
              <Ionicons name={feature.icon} size={23} color="#1c5d43" />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: theme.text, fontSize: 15, fontWeight: "700" }}>
                {feature.title}
              </Text>
              <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 18 }}>
                {feature.description}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={19} color={theme.muted} />
          </Pressable>
        );
      })}

      <View style={{ marginTop: 8 }}>
        <Text
          style={{
            color: theme.muted,
            fontSize: 12,
            fontWeight: "800",
            letterSpacing: 0.8,
            marginBottom: 8,
          }}
        >
          DEMO TEKNIS
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/push")}
          style={{
            alignItems: "center",
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: 16,
            borderWidth: 1,
            flexDirection: "row",
            gap: 12,
            padding: 14,
          }}
        >
          <Ionicons name="phone-portrait-outline" size={20} color={theme.muted} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontSize: 13, fontWeight: "700" }}>
              Uji push token
            </Text>
            <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 17, marginTop: 3 }}>
              Token hanya alamat teknis perangkat untuk notifikasi server, bukan
              tombol SOS atau pengirim lokasi.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.muted} />
        </Pressable>
      </View>
    </ScrollView>
  );
}
