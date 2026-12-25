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
  Image,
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
  const cameraRef = useRef<CameraView>(null);

const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
const [takingPhoto, setTakingPhoto] = useState(false);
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
const takePicture = async () => {
  if (!cameraRef.current || takingPhoto) return;

  try {
    setTakingPhoto(true);

    const photo = await cameraRef.current.takePictureAsync({
      quality: 0.8,
    });

    if (photo?.uri) {
      setCapturedPhoto(photo.uri);
    }
  } catch (error) {
    Alert.alert(
      "Gagal mengambil foto",
      error instanceof Error ? error.message : String(error),
    );
  } finally {
    setTakingPhoto(false);
  }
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
    <Ionicons name="camera-outline" size={20} color="#16a34a" />
    <Text style={{ color: theme.text, fontSize: 17, fontWeight: "700" }}>
      Kamera
    </Text>
  </View>

  {!cameraPermission ? (
    <ActivityIndicator
      style={{ marginVertical: 24 }}
      color="#16a34a"
    />
  ) : cameraPermission.granted ? (
    capturedPhoto ? (
      <>
        <Image
          source={{ uri: capturedPhoto }}
          style={{
            height: 280,
            marginTop: 12,
            borderRadius: 10,
          }}
          resizeMode="cover"
        />

        <Pressable
          onPress={() => setCapturedPhoto(null)}
          style={[actionStyle, { marginTop: 12 }]}
        >
          <Ionicons name="refresh-outline" size={18} color="#fff" />
          <Text style={actionTextStyle}>Foto Ulang</Text>
        </Pressable>
      </>
    ) : (
      <>
        <CameraView
          ref={cameraRef}
          facing={cameraFacing}
          style={{
            height: 280,
            marginTop: 12,
            overflow: "hidden",
            borderRadius: 10,
          }}
        />

        <Pressable
          disabled={takingPhoto}
          onPress={() => void takePicture()}
          style={[
            actionStyle,
            { marginTop: 12, backgroundColor: "#2563eb" },
          ]}
        >
          {takingPhoto ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Ionicons name="camera" size={20} color="#fff" />
          )}

          <Text style={actionTextStyle}>
            {takingPhoto ? "Mengambil Foto..." : "Jepret Foto"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() =>
            setCameraFacing((facing) =>
              facing === "back" ? "front" : "back"
            )
          }
          style={[actionStyle, { marginTop: 12 }]}
        >
          <Ionicons
            name="camera-reverse-outline"
            size={18}
            color="#fff"
          />
          <Text style={actionTextStyle}>
            Ganti ke Kamera {cameraFacing === "back" ? "Depan" : "Belakang"}
          </Text>
        </Pressable>
      </>
    )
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
