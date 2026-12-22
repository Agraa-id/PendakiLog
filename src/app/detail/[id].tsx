import { Ionicons } from "@expo/vector-icons";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useCallback, useContext, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import ErrorMessage from "../../components/ErrorMessage";
import Loading from "../../components/Loading";
import MountainScenery from "../../components/MountainScenery";
import { getMountainById, getWeather } from "../../services/mountainService";
import type { MountainLog, WeatherData } from "../../types/mountain";
import { ThemeContext } from "../../contexts/ThemeContext";

export default function DetailScreen() {
  const { darkMode } = useContext(ThemeContext);
  const { id } = useLocalSearchParams<{ id: string }>();

  const [mountain, setMountain] = useState<MountainLog | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const theme = {
    bg: darkMode ? "#0f172a" : "#f4f7f1",
    cardBg: darkMode ? "#1e293b" : "#ffffff",
    textPrimary: darkMode ? "#f8fafc" : "#172b22",
    textSecondary: darkMode ? "#94a3b8" : "#68796e",
    border: darkMode ? "#334155" : "#e2eae0",
  };

  // Cuaca puncak dari API eksternal (Open-Meteo) pakai .then() / .catch()
  const loadWeather = useCallback((m: MountainLog) => {
    if (m.latitude === undefined || m.longitude === undefined) return;

    setWeatherLoading(true);
    setWeatherError(null);
    getWeather(m.latitude, m.longitude, m.elevation)
      .then((data) => setWeather(data))
      .catch((err) => setWeatherError(String(err)))
      .finally(() => setWeatherLoading(false));
  }, []);

  // Ambil detail gunung (async/await + try/catch/finally)
  const loadMountain = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getMountainById(id);
      setMountain(response.data);
      loadWeather(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [id, loadWeather]);

  useEffect(() => {
    loadMountain();
  }, [loadMountain]);

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <Loading message="Mengambil detail gunung..." />
      </View>
    );
  }

  if (error || !mountain) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <ErrorMessage
          message={error ?? "Data gunung tidak ditemukan."}
          onRetry={loadMountain}
        />
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={{ padding: 18, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen options={{ title: mountain.name, headerBackTitle: "Kembali" }} />

      <MountainScenery
        style={{ borderRadius: 24, height: 224, justifyContent: "flex-end", overflow: "hidden" }}
        imageStyle={{ borderRadius: 24 }}
      >
        <View style={{ padding: 20 }}>
          <View
            style={{
              alignSelf: "flex-start",
              backgroundColor: "rgba(12,35,29,0.78)",
              borderRadius: 18,
              marginBottom: 8,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Text
              style={{
                color: "#d6f186",
                fontSize: 10,
                fontWeight: "800",
                letterSpacing: 0.6,
              }}
            >
              DATA SIMULASI
            </Text>
          </View>
          <View
            style={{
              alignSelf: "flex-start",
              backgroundColor:
                mountain.status === "Buka"
                  ? "#dcfce7"
                  : mountain.status === "Waspada"
                    ? "#fef3c7"
                    : "#fee2e2",
              borderRadius: 20,
              marginBottom: 10,
              paddingHorizontal: 11,
              paddingVertical: 6,
            }}
          >
            <Text
              style={{
                color:
                  mountain.status === "Buka"
                    ? "#15803d"
                    : mountain.status === "Waspada"
                      ? "#b45309"
                      : "#b91c1c",
                fontSize: 11,
                fontWeight: "800",
              }}
            >
              Status contoh: {mountain.status}
            </Text>
          </View>
          <Text style={{ color: "#ffffff", fontSize: 28, fontWeight: "800" }}>
            {mountain.name}
          </Text>
          <View style={{ alignItems: "center", flexDirection: "row", gap: 6, marginTop: 5 }}>
            <Ionicons name="location" size={15} color="#d6f186" />
            <Text style={{ color: "#f0f5e9", fontSize: 13 }}>
              {mountain.location}
            </Text>
          </View>
        </View>
      </MountainScenery>

      <View
        style={{
          backgroundColor: darkMode ? "#362f1f" : "#fff7e6",
          borderColor: darkMode ? "#66522a" : "#f1d59a",
          borderRadius: 14,
          borderWidth: 1,
          marginTop: 16,
          padding: 13,
        }}
      >
        <Text
          style={{
            color: darkMode ? "#f4d99e" : "#79531a",
            fontSize: 12,
            lineHeight: 18,
          }}
        >
          Nama destinasi, status jalur, harga, dan ringkasan di halaman ini
          adalah data simulasi untuk demo. Bukan informasi resmi untuk perjalanan.
        </Text>
      </View>

      <Text style={{ color: theme.textPrimary, fontSize: 18, fontWeight: "800", marginBottom: 12, marginTop: 22 }}>
        Ringkasan jalur
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
        <View style={[styles.infoBox, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <Ionicons name="trail-sign-outline" size={22} color="#1c5d43" />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Ketinggian</Text>
          <Text style={[styles.infoValue, { color: theme.textPrimary }]}>
            {mountain.elevation.toLocaleString("id-ID")} mdpl
          </Text>
        </View>

        <View style={[styles.infoBox, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <Ionicons name="time-outline" size={22} color="#1c5d43" />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Estimasi</Text>
          <Text style={[styles.infoValue, { color: theme.textPrimary }]}>{mountain.estimatedTime}</Text>
        </View>

        <View style={[styles.infoBox, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <Ionicons name="fitness-outline" size={22} color="#1c5d43" />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Kesulitan</Text>
          <Text style={[styles.infoValue, { color: theme.textPrimary }]}>{mountain.difficulty}</Text>
        </View>

        <View style={[styles.infoBox, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <Ionicons name="ticket-outline" size={22} color="#1c5d43" />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Tiket masuk</Text>
          <Text style={[styles.infoValue, { color: theme.textPrimary }]}>
            Rp {mountain.price.toLocaleString("id-ID")}
          </Text>
        </View>
      </View>

      {mountain.latitude !== undefined && (
        <View style={[styles.descCard, { backgroundColor: theme.cardBg, borderColor: theme.border, borderWidth: 1 }]}>
          <View style={{ alignItems: "center", flexDirection: "row", gap: 9, marginBottom: 12 }}>
            <Ionicons name="partly-sunny-outline" size={22} color="#d59031" />
            <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginBottom: 0 }]}>
              Cuaca di jalur
            </Text>
          </View>
          {weatherLoading ? (
            <Loading message="Mengambil data cuaca..." />
          ) : weatherError ? (
            <ErrorMessage
              message={weatherError}
              onRetry={() => loadWeather(mountain)}
            />
          ) : weather ? (
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <View>
                <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: "800" }}>
                  {weather.temperature}°C
                </Text>
                <Text style={[styles.descText, { color: theme.textSecondary }]}>
                  {weather.condition}
                </Text>
              </View>
              <View style={{ alignItems: "center", flexDirection: "row", gap: 6 }}>
                <Ionicons name="speedometer-outline" size={16} color={theme.textSecondary} />
                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
                  {weather.windSpeed} km/jam
                </Text>
              </View>
              <Text style={{ color: theme.textSecondary, fontSize: 11, alignSelf: "flex-end" }}>
                Data cuaca langsung
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <View style={[styles.descCard, { backgroundColor: theme.cardBg, borderColor: theme.border, borderWidth: 1 }]}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Tentang jalur ini</Text>
        <Text style={[styles.descText, { color: theme.textSecondary }]}>{mountain.description}</Text>
      </View>
      
      <Pressable
        style={styles.backBtn}
        onPress={() => router.replace("/home")}
        accessibilityRole="button"
      >
        <Ionicons name="arrow-back" size={18} color="#ffffff" />
        <Text style={styles.backBtnText}>Kembali ke jelajah</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  errorText: { fontSize: 16, color: "#ef4444", marginBottom: 12 },
  infoBox: { alignItems: "flex-start", borderRadius: 16, borderWidth: 1, flexGrow: 1, flexBasis: "47%", padding: 14 },
  infoLabel: { fontSize: 11, marginTop: 8 },
  infoValue: { fontSize: 14, fontWeight: "800", marginTop: 3, textAlign: "left" },
  descCard: { padding: 16, borderRadius: 18, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  descText: { fontSize: 14, lineHeight: 22 },
  backBtn: { backgroundColor: "#1c5d43", padding: 15, borderRadius: 14, alignItems: "center", marginBottom: 20, flexDirection: "row", justifyContent: "center", gap: 8 },
  backBtnText: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
});