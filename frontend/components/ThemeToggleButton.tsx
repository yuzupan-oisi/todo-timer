"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { IconButton } from "@/components/ui/icon-button";

export function ThemeToggleButton() {
  const { theme, setTheme } = useTheme();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" || theme === "system" ? "light" : "dark");
  };

  if (!isMounted) {
    return null;
  }

  const iconName = theme === "dark" ? "sunny" : "bedtime";

  return (
    <IconButton
      onClick={toggleTheme}
      iconName={iconName}
    />
  );
}
