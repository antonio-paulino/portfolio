import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import SettingsBrightnessOutlined from "@mui/icons-material/SettingsBrightnessOutlined";
import type { SvgIconComponent } from "@mui/icons-material";
import type { ThemePreference } from "@/lib/theme";

/** One icon per theme choice, shared by the top-bar button and the mobile menu. */
export const themeIcons: Record<ThemePreference, SvgIconComponent> = {
  system: SettingsBrightnessOutlined,
  light: LightModeOutlined,
  dark: DarkModeOutlined,
};
