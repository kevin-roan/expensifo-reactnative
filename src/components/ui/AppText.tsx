import { Text, type TextProps, type TextStyle } from "react-native";

import { useTheme } from "@/theme";
import type { TypographyVariant } from "@/theme/typography";
import type { ColorTokens } from "@/theme/colors";

type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: keyof ColorTokens;
  align?: TextStyle["textAlign"];
  /** Literal colour escape hatch for inverse surfaces. */
  tint?: string;
};

export function AppText({
  variant = "body",
  color = "text",
  align,
  tint,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();

  return (
    <Text
      {...rest}
      style={[
        theme.typography[variant],
        { color: tint ?? theme.colors[color], textAlign: align },
        style,
      ]}
    />
  );
}
