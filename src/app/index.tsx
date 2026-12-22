import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useContext, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import MountainScenery from "../components/MountainScenery";
import { styles } from "../constants/styles";
import { ThemeContext } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import {
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR,
} from "../services/supabase";

export default function LoginScreen() {
  const { darkMode } = useContext(ThemeContext);
  const { signIn, signUp } = useAuth();

  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [callsign, setCallsign] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const theme = {
    bg: darkMode ? "#0f172a" : "#f4f7f1",
    textPrimary: darkMode ? "#f8fafc" : "#172b22",
    textSecondary: darkMode ? "#94a3b8" : "#68796e",
    border: darkMode ? "#334155" : "#e2eae0",
    inputBg: darkMode ? "#1e293b" : "#ffffff",
  };

  const handleAuthentication = async () => {
    const trimmedEmail = email.trim();
    const trimmedCallsign = callsign.trim();
    if (!trimmedEmail || !password || (isRegistering && !trimmedCallsign)) {
      Alert.alert(
        "Peringatan",
        isRegistering
          ? "Lengkapi nama pendaki, email, dan password."
          : "Masukkan email dan password.",
      );
      return;
    }

    try {
      setSubmitting(true);
      if (isRegistering) {
        const signedIn = await signUp(
          trimmedEmail,
          password,
          trimmedCallsign,
        );
        if (!signedIn) {
          Alert.alert(
            "Periksa email",
            "Akun berhasil dibuat. Konfirmasi email Anda sebelum masuk.",
          );
          setIsRegistering(false);
          return;
        }
      } else {
        await signIn(trimmedEmail, password);
      }
      router.replace("/home");
    } catch (error) {
      Alert.alert(
        isRegistering ? "Pendaftaran gagal" : "Login gagal",
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 20,
        paddingVertical: 24,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <MountainScenery
        style={{ borderRadius: 24, height: 220, overflow: "hidden" }}
        imageStyle={{ borderRadius: 24 }}
      >
        <View style={{ flex: 1, justifyContent: "flex-end", padding: 22 }}>
          <View
            style={{
              alignItems: "center",
              backgroundColor: "rgba(255,255,255,0.18)",
              borderRadius: 14,
              height: 46,
              justifyContent: "center",
              marginBottom: 14,
              width: 46,
            }}
          >
            <MaterialCommunityIcons name="terrain" size={30} color="#d6f186" />
          </View>
          <Text style={{ color: "#ffffff", fontSize: 28, fontWeight: "800" }}>
            PendakiLog
          </Text>
          <Text style={{ color: "#f0f5e9", fontSize: 13, marginTop: 4 }}>
            Temukan jalur. Siapkan pendakian.
          </Text>
        </View>
      </MountainScenery>

      <View
        style={{
          backgroundColor: theme.inputBg,
          borderColor: theme.border,
          borderRadius: 24,
          borderWidth: 1,
          marginTop: -18,
          padding: 20,
          paddingTop: 34,
        }}
      >
        <Text
          style={{
            color: "#1c5d43",
            fontSize: 10,
            fontWeight: "800",
            letterSpacing: 1.2,
          }}
        >
          {isRegistering ? "MULAI PETUALANGAN" : "SELAMAT DATANG KEMBALI"}
        </Text>
        <Text
          style={{
            color: theme.textPrimary,
            fontSize: 22,
            fontWeight: "800",
            marginTop: 5,
          }}
        >
          {isRegistering ? "Buat akun pendaki" : "Masuk ke akunmu"}
        </Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4, marginBottom: 20 }}>
          Catat perjalanan dan temukan informasi jalur pendakian.
        </Text>
        {!isSupabaseConfigured ? (
          <Text
            style={{
              color: "#dc2626",
              textAlign: "center",
              marginBottom: 16,
              fontSize: 12,
            }}
          >
            {SUPABASE_CONFIG_ERROR}
          </Text>
        ) : null}

        {isRegistering ? (
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Nama Pendaki
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                },
              ]}
              placeholder="Masukkan nama panggilan..."
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="words"
              value={callsign}
              onChangeText={setCallsign}
            />
          </View>
        ) : null}

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>Email</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
                color: theme.textPrimary,
              },
            ]}
            placeholder="nama@email.com"
            placeholderTextColor={theme.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>
            Password
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
                color: theme.textPrimary,
              },
            ]}
            placeholder="Masukkan password..."
            placeholderTextColor={theme.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={isRegistering ? "new-password" : "current-password"}
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {!isRegistering ? (
          <>
            <Pressable
              style={[styles.primaryBtn, submitting && { opacity: 0.7 }]}
              onPress={handleAuthentication}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Ionicons name="log-in-outline" size={20} color="white" />
              )}
              <Text style={styles.btnText}>Masuk ke PendakiLog</Text>
            </Pressable>

            <Pressable onPress={() => setIsRegistering(true)}>
              <Text style={styles.switchText}>Belum punya akun? Buat Akun</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable
              style={[styles.secondaryBtn, submitting && { opacity: 0.7 }]}
              onPress={handleAuthentication}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Ionicons name="person-add-outline" size={20} color="white" />
              )}
              <Text style={styles.btnText}>Daftar Akun Baru</Text>
            </Pressable>

            <Pressable onPress={() => setIsRegistering(false)}>
              <Text style={styles.switchText}>Sudah punya akun? Login</Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}
