import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Device from "expo-device";
import * as DocumentPicker from "expo-document-picker";
import * as Location from "expo-location";
import { Accelerometer, Magnetometer } from "expo-sensors";
import { useContext, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { ThemeContext } from "../contexts/ThemeContext";

type SensorVector = {
  x: number;
  y: number;
  z: number;
};

function formatFileSize(bytes: number | null): string {
  if (bytes === null) {
    return "Tidak diketahui";
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function getCompassDirection(degrees: number): string {
  const directions = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"];
  const normalizedDegrees = ((degrees % 360) + 360) % 360;
  return directions[Math.round(normalizedDegrees / 45) % directions.length];
}

function getCompassHeading(
  gravity: SensorVector,
  magneticField: SensorVector,
): number | null {
  const gravityMagnitude = Math.hypot(gravity.x, gravity.y, gravity.z);
  if (gravityMagnitude < 0.1) {
    return null;
  }

  const gx = gravity.x / gravityMagnitude;
  const gy = gravity.y / gravityMagnitude;
  const gz = gravity.z / gravityMagnitude;
  const hx = magneticField.y * gz - magneticField.z * gy;
  const hy = magneticField.z * gx - magneticField.x * gz;
  const hz = magneticField.x * gy - magneticField.y * gx;
  const horizontalMagnitude = Math.hypot(hx, hy, hz);
  if (horizontalMagnitude < 1e-6) {
    return null;
  }

  const normalizedHx = hx / horizontalMagnitude;
  const normalizedHy = hy / horizontalMagnitude;
  const normalizedHz = hz / horizontalMagnitude;
  const my = gz * normalizedHx - gx * normalizedHz;
  const degrees = (Math.atan2(normalizedHy, my) * 180) / Math.PI;
  return (degrees + 360) % 360;
}

export default function DeviceAccessScreen() {
  const { darkMode } = useContext(ThemeContext);
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [locationLoading, setLocationLoading] = useState(false);
  const [document, setDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [cameraFacing, setCameraFacing] = useState<"back" | "front">("back");
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [heading, setHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);
  const [compassLoading, setCompassLoading] = useState(false);
  const [compassError, setCompassError] = useState<string | null>(null);
  const compassScreenMounted = useRef(false);
  const gravityReading = useRef<SensorVector | null>(null);
  const magneticReading = useRef<SensorVector | null>(null);
  const accelerometerSubscription = useRef<ReturnType<
    typeof Accelerometer.addListener
  > | null>(null);
  const compassSubscription = useRef<ReturnType<
    typeof Magnetometer.addListener
  > | null>(null);

  useEffect(() => {
    compassScreenMounted.current = true;
    const unsubscribe = () => {
      compassScreenMounted.current = false;
      accelerometerSubscription.current?.remove();
      accelerometerSubscription.current = null;
      compassSubscription.current?.remove();
      compassSubscription.current = null;
    };
    return unsubscribe;
  }, []);

  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#f8fafc" : "#0f172a",
    muted: darkMode ? "#94a3b8" : "#64748b",
    border: darkMode ? "#334155" : "#cbd5e1",
  };

  const requestLocation = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin lokasi diperlukan",
          "Izinkan akses lokasi saat aplikasi digunakan untuk mengambil koordinat.",
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation);
    } catch (error) {
      Alert.alert(
        "Gagal mengambil lokasi",
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });
      if (result.canceled) {
        return;
      }
      const selectedAsset = result.assets[0];
      if (!selectedAsset) {
        throw new Error("Dokumen terpilih tidak tersedia.");
      }
      setDocument(selectedAsset);
    } catch (error) {
      Alert.alert(
        "Gagal memilih dokumen",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

  const startCompass = async () => {
    if (Platform.OS === "web") {
      setCompassError("Kompas memerlukan sensor pada perangkat Android/iOS.");
      return;
    }

    if (accelerometerSubscription.current || compassSubscription.current) {
      return;
    }

    try {
      setCompassLoading(true);
      setCompassError(null);
      const [accelerometerAvailable, magnetometerAvailable] = await Promise.all(
        [Accelerometer.isAvailableAsync(), Magnetometer.isAvailableAsync()],
      );
      if (!compassScreenMounted.current) {
        return;
      }
      if (!accelerometerAvailable || !magnetometerAvailable) {
        setCompassError(
          "Sensor accelerometer atau magnetometer tidak tersedia pada perangkat ini.",
        );
        return;
      }

      gravityReading.current = null;
      magneticReading.current = null;
      const updateHeading = () => {
        const gravity = gravityReading.current;
        const magneticField = magneticReading.current;
        if (!gravity || !magneticField) {
          return;
        }

        const nextHeading = getCompassHeading(gravity, magneticField);
        if (nextHeading !== null) {
          setHeading(nextHeading);
        }
      };
      accelerometerSubscription.current = Accelerometer.addListener(
        (reading) => {
          gravityReading.current = reading;
          updateHeading();
        },
      );
      compassSubscription.current = Magnetometer.addListener((reading) => {
        magneticReading.current = reading;
        updateHeading();
      });
      setCompassActive(true);
    } catch (error) {
      accelerometerSubscription.current?.remove();
      accelerometerSubscription.current = null;
      compassSubscription.current?.remove();
      compassSubscription.current = null;
      if (compassScreenMounted.current) {
        setCompassError(error instanceof Error ? error.message : String(error));
      }
    } finally {
      if (compassScreenMounted.current) {
        setCompassLoading(false);
      }
    }
  };

  const stopCompass = () => {
    accelerometerSubscription.current?.remove();
    accelerometerSubscription.current = null;
    compassSubscription.current?.remove();
    compassSubscription.current = null;
    setCompassActive(false);
  };

  const cardStyle = {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  };

  const actionStyle = {
    alignItems: "center" as const,
    backgroundColor: "#16a34a",
    borderRadius: 10,
    flexDirection: "row" as const,
    gap: 8,
    justifyContent: "center" as const,
    padding: 12,
  };

  const actionTextStyle = {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600" as const,
  };

  const labelStyle = {
    color: theme.muted,
    fontSize: 13,
    marginTop: 8,
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
    >
      <Text
        style={{
          color: theme.text,
          fontSize: 22,
          fontWeight: "700",
          marginBottom: 6,
        }}
      >
        Akses Perangkat
      </Text>
      <Text style={{ color: theme.muted, marginBottom: 16 }}>
        Gunakan alat perangkat untuk membantu persiapan perjalananmu. Sensor
        kompas hanya tersedia di aplikasi mobile.
      </Text>

      <View style={cardStyle}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="phone-portrait-outline" size={20} color="#16a34a" />
          <Text style={{ color: theme.text, fontSize: 17, fontWeight: "700" }}>
            Informasi Perangkat
          </Text>
        </View>
        <Text style={labelStyle}>
          Perangkat: {Device.modelName ?? "Tidak diketahui"}
        </Text>
        <Text style={labelStyle}>
          Produsen: {Device.manufacturer ?? "Tidak diketahui"}
        </Text>
        <Text style={labelStyle}>
          Sistem: {Device.osName ?? "Tidak diketahui"} {Device.osVersion ?? ""}
        </Text>
        <Text style={labelStyle}>
          Perangkat fisik: {Device.isDevice ? "Ya" : "Tidak (simulator)"}
        </Text>
      </View>

      <View style={cardStyle}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="compass-outline" size={20} color="#16a34a" />
          <Text style={{ color: theme.text, fontSize: 17, fontWeight: "700" }}>
            Kompas
          </Text>
        </View>
        <Text style={labelStyle}>
          {Platform.OS === "web"
            ? "Buka PendakiLog di perangkat Android/iOS untuk menggunakan sensor kompas."
            : "Arah dihitung dari magnetometer dan gravitasi. Pegang HP mendatar dengan layar menghadap ke atas."}
        </Text>
        {heading !== null ? (
          <View style={{ alignItems: "center", marginVertical: 16 }}>
            <View
              style={{
                alignItems: "center",
                borderColor: theme.border,
                borderRadius: 64,
                borderWidth: 2,
                height: 128,
                justifyContent: "center",
                width: 128,
              }}
            >
              <Text
                style={{
                  color: "#ef4444",
                  fontSize: 12,
                  fontWeight: "700",
                  position: "absolute",
                  top: 8,
                }}
              >
                U
              </Text>
              <Ionicons
                name="arrow-up"
                size={38}
                color="#16a34a"
                style={{
                  transform: [{ rotate: `${heading}deg` }],
                }}
              />
            </View>
            <Text
              style={{
                color: theme.text,
                fontSize: 24,
                fontWeight: "700",
                marginTop: 10,
              }}
            >
              {heading.toFixed(0)}° {getCompassDirection(heading)}
            </Text>
          </View>
        ) : null}
        {compassError ? (
          <Text style={{ color: "#dc2626", fontSize: 13, marginTop: 10 }}>
            Kompas tidak tersedia: {compassError}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          disabled={compassLoading || Platform.OS === "web"}
          onPress={() => {
            if (compassActive) {
              stopCompass();
            } else {
              void startCompass();
            }
          }}
          style={[
            actionStyle,
            {
              marginTop: 12,
              opacity: compassLoading || Platform.OS === "web" ? 0.55 : 1,
              backgroundColor: compassActive ? "#64748b" : "#16a34a",
            },
          ]}
        >
          {compassLoading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Ionicons
              name={compassActive ? "pause-outline" : "compass-outline"}
              size={18}
              color="#ffffff"
            />
          )}
          <Text style={actionTextStyle}>
            {compassLoading
              ? "Mengaktifkan kompas..."
              : compassActive
                ? "Matikan Kompas"
                : "Aktifkan Kompas"}
          </Text>
        </Pressable>
      </View>

      <View style={cardStyle}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="navigate-outline" size={20} color="#16a34a" />
          <Text style={{ color: theme.text, fontSize: 17, fontWeight: "700" }}>
            Lokasi GPS
          </Text>
        </View>
        <Text style={labelStyle}>
          Minta izin lokasi saat digunakan untuk mencatat posisi saat ini.
        </Text>
        {location ? (
          <View style={{ marginVertical: 10 }}>
            <Text style={{ color: theme.text }}>
              Latitude: {location.coords.latitude.toFixed(6)}
            </Text>
            <Text style={{ color: theme.text }}>
              Longitude: {location.coords.longitude.toFixed(6)}
            </Text>
            <Text style={{ color: theme.text }}>
              Akurasi:{" "}
              {location.coords.accuracy?.toFixed(1) ?? "Tidak diketahui"} m
            </Text>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          disabled={locationLoading}
          onPress={() => void requestLocation()}
          style={[
            actionStyle,
            { marginTop: 12, opacity: locationLoading ? 0.7 : 1 },
          ]}
        >
          {locationLoading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Ionicons name="locate-outline" size={18} color="#ffffff" />
          )}
          <Text style={actionTextStyle}>
            {locationLoading ? "Mengambil lokasi..." : "Ambil Lokasi Saat Ini"}
          </Text>
        </Pressable>
      </View>

      <View style={cardStyle}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="document-attach-outline" size={20} color="#16a34a" />
          <Text style={{ color: theme.text, fontSize: 17, fontWeight: "700" }}>
            Pemilih Dokumen
          </Text>
        </View>
        <Text style={labelStyle}>
          Pilih berkas pendakian dari penyimpanan perangkat.
        </Text>
        {document ? (
          <View style={{ marginVertical: 10 }}>
            <Text style={{ color: theme.text, fontWeight: "600" }}>
              {document.name}
            </Text>
            <Text style={labelStyle}>
              Ukuran: {formatFileSize(document.size ?? null)}
            </Text>
            <Text style={labelStyle}>
              Tipe: {document.mimeType ?? "Tidak diketahui"}
            </Text>
            <Text style={[labelStyle, { flexWrap: "wrap" }]}>
              URI: {document.uri}
            </Text>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => void pickDocument()}
          style={[actionStyle, { marginTop: 12 }]}
        >
          <Ionicons name="folder-open-outline" size={18} color="#ffffff" />
          <Text style={actionTextStyle}>Pilih Dokumen</Text>
        </Pressable>
      </View>

      <View style={cardStyle}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="camera-outline" size={20} color="#16a34a" />
          <Text style={{ color: theme.text, fontSize: 17, fontWeight: "700" }}>
            Kamera
          </Text>
        </View>
        {!cameraPermission ? (
          <ActivityIndicator style={{ marginVertical: 24 }} color="#16a34a" />
        ) : cameraPermission.granted ? (
          <>
            <CameraView
              facing={cameraFacing}
              style={{
                height: 280,
                marginTop: 12,
                overflow: "hidden",
                borderRadius: 10,
              }}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setCameraFacing((facing) =>
                  facing === "back" ? "front" : "back",
                )
              }
              style={[actionStyle, { marginTop: 12 }]}
            >
              <Ionicons
                name="camera-reverse-outline"
                size={18}
                color="#ffffff"
              />
              <Text style={actionTextStyle}>
                Ganti ke Kamera {cameraFacing === "back" ? "Depan" : "Belakang"}
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={labelStyle}>
              {cameraPermission.canAskAgain
                ? "Izinkan akses kamera untuk menampilkan pratinjau."
                : "Izin kamera ditolak. Aktifkan kembali melalui pengaturan perangkat."}
            </Text>
            {cameraPermission.canAskAgain ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void requestCameraPermission()}
                style={[actionStyle, { marginTop: 12 }]}
              >
                <Ionicons name="lock-open-outline" size={18} color="#ffffff" />
                <Text style={actionTextStyle}>Minta Izin Kamera</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </View>
    </ScrollView>
  );
}
