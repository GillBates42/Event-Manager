import { useColorMode } from "@/providers/ColorModeProvider.tsx";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

export const ColorModeToggle = () => {
  const context = useColorMode();
  const { colorMode, setColorMode } = context;
  const ColorModeIcon = () => {
    if (colorMode === "light") {
      return <Sun className="h-5 w-5" />;
    } else if (colorMode === "dark") {
      return <Moon className="h-5 w-5" />;
    } else {
      return <Monitor className="h-5 w-5" />;
    }
  };
  const onToggleColorMode = () => {
    // Cycle through light -> dark -> system
    if (colorMode === "light") {
      setColorMode("dark");
    } else if (colorMode === "dark") {
      setColorMode("system");
    } else {
      setColorMode("light");
    }
  };
  return (
    <>
      <Button onClick={onToggleColorMode}>
        <ColorModeIcon />
      </Button>
    </>
  );
};
