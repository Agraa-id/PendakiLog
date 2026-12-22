import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemeContext } from "../contexts/ThemeContext";
import { useContext } from "react";

const ITEMS = [
  { label: "Gunung", href: "/home", icon: "compass-outline" },
  { label: "Fitur", href: "/features", icon: "grid-outline" },
  { label: "Profil", href: "/profile", icon: "person-outline" },
] as const;

export default function BottomNavigation() {
  const pathname = usePathname();
  const { darkMode } = useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const background = darkMode ? "#10271f" : "#ffffff";
  const border = darkMode ? "#294337" : "#e2eae0";
  const muted = darkMode ? "#9db4a7" : "#68796e";

  return (
    <View
      style={{
        backgroundColor: background,
        borderTopColor: border,
        borderTopWidth: 1,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingHorizontal: 12,
        paddingTop: 8,
      }}
    >
      <View
        style={{
          alignSelf: "center",
          flexDirection: "row",
          maxWidth: 560,
          width: "100%",
        }}
      >
        {ITEMS.map((item) => {
          const active =
            item.href === "/home"
              ? pathname === "/home" || pathname.startsWith("/detail/")
              : item.href === "/features"
                ? [
                    "/features",
                    "/safety",
                    "/local",
                    "/push",
                    "/device-access",
                  ].includes(pathname)
                : pathname === item.href;
          const color = active ? "#1c5d43" : muted;

          return (
            <Pressable
              key={item.href}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => router.navigate(item.href)}
              style={{
                alignItems: "center",
                flex: 1,
                gap: 3,
                paddingVertical: 5,
              }}
            >
              <Ionicons name={item.icon} size={21} color={color} />
              <Text
                style={{
                  color,
                  fontSize: 11,
                  fontWeight: active ? "700" : "500",
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
