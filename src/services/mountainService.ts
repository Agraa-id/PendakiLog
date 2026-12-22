// Muhammad Arief Alghifari
// 202417030110284
import type { ApiResponse } from "../types/api";
import type {
  MountainLog,
  NewMountainInput,
  OpenMeteoResponse,
  WeatherData,
} from "../types/mountain";
import { getSupabaseClient } from "./supabase";

export const DEMO_MOUNTAINS: MountainLog[] = [
  {
    id: "demo-arunika",
    name: "Gunung Arunika",
    location: "Lembah Arunika, Jawa Tengah",
    elevation: 2840,
    status: "Buka",
    description:
      "Jalur simulasi dengan hutan pinus, punggung bukit terbuka, dan panorama matahari terbit.",
    price: 35000,
    difficulty: "Menengah",
    estimatedTime: "± 6 jam",
  },
  {
    id: "demo-mahitala",
    name: "Gunung Mahitala",
    location: "Pegunungan Mahitala, Jawa Barat",
    elevation: 3175,
    status: "Waspada",
    description:
      "Contoh jalur menantang dengan beberapa pos istirahat dan area perkemahan di lereng.",
    price: 45000,
    difficulty: "Sulit",
    estimatedTime: "2 hari",
  },
  {
    id: "demo-puspa",
    name: "Gunung Puspa Raya",
    location: "Dataran Puspa, Jawa Timur",
    elevation: 2460,
    status: "Buka",
    description:
      "Rute simulasi yang ramah untuk pendaki pemula dengan pemandangan padang rumput.",
    price: 25000,
    difficulty: "Pemula",
    estimatedTime: "± 4 jam",
  },
  {
    id: "demo-langkasa",
    name: "Gunung Langkasa",
    location: "Kawasan Langkasa, Sumatra",
    elevation: 2995,
    status: "Tutup",
    description:
      "Contoh destinasi dengan jalur hutan lebat dan punggungan berkabut.",
    price: 40000,
    difficulty: "Menengah",
    estimatedTime: "± 7 jam",
  },
  {
    id: "demo-telaga-senja",
    name: "Gunung Telaga Senja",
    location: "Lereng Telaga, Bali",
    elevation: 1985,
    status: "Buka",
    description:
      "Jalur simulasi singkat menuju puncak dengan area pandang ke lembah.",
    price: 30000,
    difficulty: "Pemula",
    estimatedTime: "± 3 jam",
  },
];

// The user-facing catalog is static demo content, not operational trail data.

export const getMountains = async (): Promise<ApiResponse<MountainLog[]>> => {
  return {
    success: true,
    data: DEMO_MOUNTAINS,
    message: "Menampilkan data simulasi untuk demo",
  };
};

export const getMountainById = async (
  id: string
): Promise<ApiResponse<MountainLog>> => {
  const demoMountain = DEMO_MOUNTAINS.find((mountain) => mountain.id === id);
  if (demoMountain) {
    return {
      success: true,
      data: demoMountain,
      message: "Menampilkan data simulasi untuk demo",
    };
  }

  const { data, error } = await getSupabaseClient()
    .from("mountain_logs")
    .select("*")
    .eq("id", id)
    .single();
  if (error) {
    throw error;
  }
  return {
    success: true,
    data: {
      id: data.id,
      name: data.name,
      location: data.location,
      elevation: data.elevation,
      status: data.status,
      description: data.description,
      price: Number(data.price),
      difficulty: data.difficulty,
      estimatedTime: data.estimated_time,
      latitude: data.latitude ?? undefined,
      longitude: data.longitude ?? undefined,
    },
    message: "Data ditemukan",
  };
};

export const addMountain = async (
  input: NewMountainInput
): Promise<ApiResponse<MountainLog>> => {
  const client = getSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser();
  if (userError) {
    throw userError;
  }
  if (!user) {
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }

  const { data, error } = await client
    .from("mountain_logs")
    .insert({
      ...input,
      user_id: user.id,
      description: "Catatan baru berhasil ditambahkan oleh pendaki.",
      difficulty: "Belum diketahui",
      estimated_time: "Belum diketahui",
    })
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return {
    success: true,
    data: {
      id: data.id,
      ...input,
      description: data.description,
      difficulty: data.difficulty,
      estimatedTime: data.estimated_time,
      latitude: data.latitude ?? undefined,
      longitude: data.longitude ?? undefined,
    },
    message: "Gunung ditambahkan",
  };
};

export const updateMountain = async (
  id: string,
  input: NewMountainInput,
): Promise<ApiResponse<MountainLog>> => {
  const { data, error } = await getSupabaseClient()
    .from("mountain_logs")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return {
    success: true,
    data: {
      id: data.id,
      ...input,
      description: data.description,
      difficulty: data.difficulty,
      estimatedTime: data.estimated_time,
      latitude: data.latitude ?? undefined,
      longitude: data.longitude ?? undefined,
    },
    message: "Data gunung berhasil diperbarui",
  };
};

export const deleteMountain = async (
  id: string
): Promise<ApiResponse<string>> => {
  const { data, error } = await getSupabaseClient()
    .from("mountain_logs")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) {
    throw error;
  }
  return { success: true, data: data.id, message: "Gunung dihapus" };
};

// ---------- API EKSTERNAL (Open-Meteo, tanpa API key) ----------

// Kode cuaca WMO -> teks Indonesia
const describeWeather = (code: number): string => {
  if (code === 0) return "Cerah";
  if (code <= 3) return "Cerah berawan";
  if (code <= 48) return "Berkabut";
  if (code <= 57) return "Gerimis";
  if (code <= 67) return "Hujan";
  if (code <= 77) return "Salju";
  if (code <= 82) return "Hujan deras";
  return "Badai petir";
};

// Ubah respons mentah API -> data yang dipakai aplikasi
const toWeatherData = (json: OpenMeteoResponse): WeatherData => ({
  temperature: json.current.temperature_2m,
  windSpeed: json.current.wind_speed_10m,
  condition: describeWeather(json.current.weather_code),
});

// Ambil cuaca puncak. fetch() = async function bawaan (pre-built),
// dibungkus new Promise supaya bisa memakai .then(), resolve(), reject().
export const getWeather = (
  latitude: number,
  longitude: number,
  elevation: number
): Promise<WeatherData> => {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${latitude}&longitude=${longitude}&elevation=${elevation}` +
    "&current=temperature_2m,wind_speed_10m,weather_code";

  return new Promise((resolve, reject) => {
    fetch(url)
      .then((response) => {
        if (response.ok) {
          resolve(response.json().then(toWeatherData));
        } else {
          reject(`Server cuaca error (status ${response.status})`);
        }
      })
      .catch(() => reject("Tidak ada koneksi internet"));
  });
};
