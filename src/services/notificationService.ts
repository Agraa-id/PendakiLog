import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

export async function setupNotificationChannel(): Promise<boolean> {
  if (Platform.OS !== "android") {
    return true;
  }

  await Notifications.setNotificationChannelAsync("pendakilog-default", {
    name: "PendakiLog - Peringatan",
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
  });

  return true;
}

export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  if (Platform.OS === "web") {
    throw new Error(
      "Push token hanya tersedia di aplikasi Android/iOS, bukan di browser.",
    );
  }

  if (!Device.isDevice) {
    throw new Error(
      "Notifikasi push membutuhkan perangkat fisik. Emulator tidak menyediakan push token.",
    );
  }

  if (Platform.OS === "android" && Constants.appOwnership === "expo") {
    throw new Error(
      "Push jarak jauh tidak didukung di Expo Go Android. Jalankan PendakiLog dengan development build.",
    );
  }

  await setupNotificationChannel();

  const existing = await Notifications.getPermissionsAsync();
  let finalStatus = existing.status;

  if (existing.status !== Notifications.PermissionStatus.GRANTED) {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested.status;
  }

  if (finalStatus !== Notifications.PermissionStatus.GRANTED) {
    throw new Error("Izin notifikasi ditolak oleh pengguna.");
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;
  if (!projectId) {
    throw new Error(
      "EAS project ID belum tersedia. Hubungkan proyek dengan EAS sebelum mendaftarkan push token.",
    );
  }

  const token = await Notifications.getExpoPushTokenAsync({ projectId });

  return token.data;
}
