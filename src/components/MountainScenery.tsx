import type { PropsWithChildren } from "react";
import {
  ImageBackground,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type MountainSceneryProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  overlayColor?: string;
}>;

export default function MountainScenery({
  children,
  style,
  imageStyle,
  overlayColor = "rgba(12, 35, 29, 0.34)",
}: MountainSceneryProps) {
  return (
    <ImageBackground
      source={require("../../assets/images/mountain-hero.png")}
      resizeMode="cover"
      imageStyle={imageStyle}
      style={style}
    >
      <View style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]} />
      {children}
    </ImageBackground>
  );
}
