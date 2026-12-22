import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useContext, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { ThemeContext } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";

export default function ProfileScreen() {
  const { darkMode } = useContext(ThemeContext);
  const { session, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const callsign =
    session?.user.user_metadata?.callsign || "Pendaki";
  const theme = {
    background: darkMode ? "#0f172a" : "#f4f7f1",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#f8fafc" : "#172b22",
    muted: darkMode ? "#94a3b8" : "#68796e",
    border: darkMode ? "#334155" : "#e2eae0",
  };

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await signOut();
      router.replace("/");
    } catch (error) {
      Alert.alert(
        "Gagal keluar",
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        alignSelf: "center",
        gap: 16,
        maxWidth: 760,
        padding: 20,
        paddingBottom: 28,
        width: "100%",
      }}
    >
      <View>
        <Text style={{ color: theme.text, fontSize: 25, fontWeight: "800" }}>
          Profil
        </Text>
        <Text style={{ color: theme.muted, fontSize: 14, marginTop: 5 }}>
          Informasi akun pendakimu.
        </Text>
      </View>

      <View
        style={{
          alignItems: "center",
          backgroundColor: theme.card,
          borderColor: theme.border,
          borderRadius: 20,
          borderWidth: 1,
          padding: 20,
        }}
      >
        <View
          style={{
            alignItems: "center",
            backgroundColor: "#1c5d43",
            borderRadius: 32,
            height: 64,
            justifyContent: "center",
            width: 64,
          }}
        >
          <Ionicons name="person" size={30} color="#d6f186" />
        </View>
        <Text style={{ color: theme.text, fontSize: 19, fontWeight: "800", marginTop: 12 }}>
          {callsign}
        </Text>
        <Text style={{ color: theme.muted, fontSize: 13, marginTop: 4 }}>
          {session?.user.email}
        </Text>
        <View
          style={{
            backgroundColor: darkMode ? "#274538" : "#eaf2e9",
            borderRadius: 20,
            marginTop: 12,
            paddingHorizontal: 12,
            paddingVertical: 6,
          }}
        >
          <Text style={{ color: "#1c5d43", fontSize: 12, fontWeight: "700" }}>
            Akun pendaki
          </Text>
        </View>
      </View>

      <View
        style={{
          backgroundColor: theme.card,
          borderColor: theme.border,
          borderRadius: 16,
          borderWidth: 1,
          padding: 16,
        }}
      >
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: "700" }}>
          Tentang katalog
        </Text>
        <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19, marginTop: 6 }}>
          Daftar gunung pada demo ini adalah konten simulasi. Selalu cek
          informasi jalur dan keselamatan dari pengelola resmi sebelum berangkat.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={signingOut}
        onPress={() => void handleSignOut()}
        style={{
          alignItems: "center",
          backgroundColor: "#fff1ef",
          borderColor: "#f4c7c1",
          borderRadius: 14,
          borderWidth: 1,
          flexDirection: "row",
          gap: 10,
          justifyContent: "center",
          opacity: signingOut ? 0.65 : 1,
          padding: 14,
        }}
      >
        <Ionicons name="log-out-outline" size={19} color="#b42318" />
        <Text style={{ color: "#b42318", fontWeight: "700" }}>
          {signingOut ? "Keluar..." : "Keluar dari akun"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
