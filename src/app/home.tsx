import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useContext, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import MountainScenery from "../components/MountainScenery";
import { styles } from "../constants/styles";
import { ThemeContext } from "../contexts/ThemeContext";
import { getMountains } from "../services/mountainService";
import type {
  FilterStatus,
  MountainLog,
  MountainStatus,
} from "../types/mountain";

const CATEGORIES: FilterStatus[] = ["Semua", "Buka", "Waspada", "Tutup"];

const BADGE_COLORS: Record<MountainStatus, { bg: string; text: string }> = {
  Buka: { bg: "#dcfce7", text: "#15803d" },
  Waspada: { bg: "#fef3c7", text: "#b45309" },
  Tutup: { bg: "#fee2e2", text: "#b91c1c" },
};

export default function HomeScreen() {
  const { darkMode } = useContext(ThemeContext);
  const [mountains, setMountains] = useState<MountainLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<FilterStatus>("Semua");

  const loadAsyncData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const response = await getMountains();
      if (!response.success) {
        throw new Error(response.message);
      }
      setMountains(response.data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAsyncData();
  }, [loadAsyncData]);

  const theme = {
    bg: darkMode ? "#0f172a" : "#f4f7f1",
    cardBg: darkMode ? "#1e293b" : "#ffffff",
    textPrimary: darkMode ? "#f8fafc" : "#172b22",
    textSecondary: darkMode ? "#94a3b8" : "#68796e",
    border: darkMode ? "#334155" : "#e2eae0",
    inputBg: darkMode ? "#1e293b" : "#ffffff",
  };

  const filteredMountains = mountains.filter((item) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query);
    const matchesCategory =
      selectedCategory === "Semua" || item.status === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const renderMountainCard = ({ item }: { item: MountainLog }) => {
    const badge = BADGE_COLORS[item.status];

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
            borderRadius: 22,
            marginBottom: 16,
            overflow: "hidden",
            padding: 0,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Lihat detail ${item.name}`}
          onPress={() => router.push(`/detail/${item.id}`)}
        >
          <MountainScenery
            style={{ height: 150, justifyContent: "flex-end" }}
            imageStyle={{ borderTopLeftRadius: 22, borderTopRightRadius: 22 }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                padding: 14,
              }}
            >
              <View
                style={{
                  backgroundColor: "rgba(12,35,29,0.72)",
                  borderRadius: 18,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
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
                  DATA DEMO
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: badge.bg,
                  borderRadius: 18,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                }}
              >
                <Text style={{ color: badge.text, fontSize: 11, fontWeight: "700" }}>
                  {item.status}
                </Text>
              </View>
            </View>
          </MountainScenery>
          <View style={{ gap: 12, padding: 16 }}>
            <View
              style={{
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.textPrimary,
                    fontSize: 19,
                    fontWeight: "800",
                  }}
                >
                  {item.name}
                </Text>
                <View
                  style={{
                    alignItems: "center",
                    flexDirection: "row",
                    gap: 5,
                    marginTop: 4,
                  }}
                >
                  <Ionicons name="location-outline" size={14} color="#1c5d43" />
                  <Text
                    numberOfLines={1}
                    style={{ color: theme.textSecondary, fontSize: 12 }}
                  >
                    {item.location}
                  </Text>
                </View>
              </View>
              <Ionicons name="arrow-forward-circle" size={28} color="#1c5d43" />
            </View>
            <View
              style={{
                borderTopColor: theme.border,
                borderTopWidth: 1,
                flexDirection: "row",
                justifyContent: "space-between",
                paddingTop: 12,
              }}
            >
              <View style={{ alignItems: "center", flexDirection: "row", gap: 6 }}>
                <MaterialCommunityIcons
                  name="image-filter-hdr"
                  size={17}
                  color="#1c5d43"
                />
                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
                  {item.elevation.toLocaleString("id-ID")} mdpl
                </Text>
              </View>
              <View style={{ alignItems: "center", flexDirection: "row", gap: 6 }}>
                <Ionicons name="time-outline" size={15} color="#1c5d43" />
                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
                  {item.estimatedTime}
                </Text>
              </View>
              <View style={{ alignItems: "center", flexDirection: "row", gap: 6 }}>
                <Ionicons name="ticket-outline" size={15} color="#1c5d43" />
                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
                  Rp {item.price.toLocaleString("id-ID")}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      </View>
    );
  };

  if (loading && mountains.length === 0) {
    return (
      <View
        style={[
          styles.container,
          {
            alignItems: "center",
            backgroundColor: theme.bg,
            justifyContent: "center",
          },
        ]}
      >
        <Loading message="Menyiapkan katalog demo..." />
      </View>
    );
  }

  if (loadError && mountains.length === 0) {
    return (
      <View
        style={[
          styles.container,
          {
            alignItems: "center",
            backgroundColor: theme.bg,
            justifyContent: "center",
          },
        ]}
      >
        <ErrorMessage message={loadError} onRetry={loadAsyncData} />
      </View>
    );
  }

  return (
    <FlatList
      data={filteredMountains}
      keyExtractor={(item) => item.id}
      renderItem={renderMountainCard}
      showsVerticalScrollIndicator={false}
      style={{
        alignSelf: "center",
        backgroundColor: theme.bg,
        maxWidth: 960,
        width: "100%",
      }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingBottom: 24,
        paddingTop: 16,
      }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadAsyncData} />
      }
      ListHeaderComponent={
        <View>
          <View
            style={{
              alignItems: "center",
              flexDirection: "row",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <View
              style={{
                alignItems: "center",
                backgroundColor: "#1c5d43",
                borderRadius: 14,
                height: 44,
                justifyContent: "center",
                width: 44,
              }}
            >
              <MaterialCommunityIcons name="terrain" size={27} color="#d6f186" />
            </View>
            <View>
              <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: "800" }}>
                PendakiLog
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 11 }}>
                JELAJAHI DENGAN PERSIAPAN
              </Text>
            </View>
          </View>

          <Text
            style={{
              color: theme.textSecondary,
              fontSize: 12,
              marginBottom: 12,
            }}
          >
            Selamat datang, pendaki.
          </Text>

          <MountainScenery
            style={{
              borderRadius: 22,
              height: 178,
              marginBottom: 16,
              overflow: "hidden",
            }}
            imageStyle={{ borderRadius: 22 }}
          >
            <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
              <Text
                style={{
                  color: "#d6f186",
                  fontSize: 10,
                  fontWeight: "800",
                  letterSpacing: 1.4,
                }}
              >
                RENCANAKAN PETUALANGANMU
              </Text>
              <Text
                style={{
                  color: "#ffffff",
                  fontSize: 24,
                  fontWeight: "800",
                  marginTop: 6,
                  maxWidth: 430,
                }}
              >
                Temukan jalur yang cocok untukmu.
              </Text>
              <Text style={{ color: "#f0f5e9", fontSize: 12, marginTop: 5 }}>
                Inspirasi pendakian, dari persiapan hingga puncak.
              </Text>
            </View>
          </MountainScenery>

          <View
            style={{
              alignItems: "center",
              backgroundColor: darkMode ? "#362f1f" : "#fff7e6",
              borderColor: darkMode ? "#66522a" : "#f1d59a",
              borderRadius: 13,
              borderWidth: 1,
              flexDirection: "row",
              gap: 9,
              marginBottom: 18,
              paddingHorizontal: 13,
              paddingVertical: 10,
            }}
          >
            <Ionicons
              name="information-circle-outline"
              size={19}
              color={darkMode ? "#f4c76b" : "#9a6a18"}
            />
            <Text
              style={{
                color: darkMode ? "#f4d99e" : "#79531a",
                flex: 1,
                fontSize: 12,
                lineHeight: 18,
              }}
            >
              Katalog berisi data simulasi untuk demo. Status dan harga bukan
              informasi resmi jalur.
            </Text>
          </View>

          <View style={{ marginBottom: 12 }}>
            <Text style={{ color: theme.textPrimary, fontSize: 20, fontWeight: "800" }}>
              Jelajahi gunung
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 3 }}>
              {mountains.length} destinasi contoh
            </Text>
          </View>

          <TextInput
            accessibilityLabel="Cari gunung atau lokasi"
            style={[
              styles.input,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
                borderRadius: 14,
                color: theme.textPrimary,
                marginBottom: 12,
              },
            ]}
            placeholder="Cari nama gunung atau lokasi..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 16,
            }}
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <Pressable
                  key={category}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setSelectedCategory(category)}
                  style={{
                    backgroundColor: active
                      ? "#1c5d43"
                      : darkMode
                        ? "#1e293b"
                        : "#e7eee6",
                    borderRadius: 20,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                  }}
                >
                  <Text
                    style={{
                      color: active ? "#ffffff" : theme.textPrimary,
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      }
      ListEmptyComponent={
        <View
          style={{
            alignItems: "center",
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
            borderRadius: 18,
            borderWidth: 1,
            padding: 22,
          }}
        >
          <Text style={{ color: theme.textPrimary, fontWeight: "700" }}>
            Tidak ada gunung yang cocok.
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 5 }}>
            Coba kata kunci atau filter status lain.
          </Text>
        </View>
      }
    />
  );
}
