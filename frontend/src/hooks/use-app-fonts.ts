// Text fonts are bundled with the app so type renders correctly offline too.
import { useFonts } from "expo-font";

export const useAppFonts = (): readonly [boolean, Error | null] =>
  useFonts({
    "Manrope": require("../../assets/fonts/Manrope-400.ttf"),
    "Manrope-Bold": require("../../assets/fonts/Manrope-700.ttf"),
    "Manrope-Heavy": require("../../assets/fonts/Manrope-800.ttf"),
    "Stage": require("../../assets/fonts/Stage.ttf"),
  });
