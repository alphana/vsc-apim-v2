import React from "react";
import { Menu, Sun, Moon, Maximize2, Minimize2, Search } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import { InlineCommandPalette } from "@/components/command-palette/inline-command-palette.tsx";

type TitleBarProps = {
  onToggleActivityBar: () => void;
};

export function TitleBar({ onToggleActivityBar }: TitleBarProps) {
  const { theme, setTheme } = useTheme();
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
      <div className="h-9 bg-activitybar text-foreground dark:text-foreground flex items-center justify-between px-2 select-none">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-foreground dark:text-foreground hover:bg-accent/50 dark:hover:bg-accent/50"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={onToggleActivityBar}>
                Toggle Activity Bar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>File</DropdownMenuItem>
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>View</DropdownMenuItem>
              <DropdownMenuItem>Help</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center gap-2">
            <div className="h-5 w-5 bg-primary dark:bg-primary rounded flex items-center justify-center text-xs font-bold text-primary-foreground dark:text-primary-foreground">
              A
            </div>
            <span className="text-sm font-medium text-foreground dark:text-foreground">
            API Management Console
          </span>
          </div>
        </div>

        <div className="flex-1 flex justify-center px-4">
          <InlineCommandPalette />
        </div>

        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="h-7 w-7 p-0 text-foreground dark:text-foreground hover:bg-accent/50 dark:hover:bg-accent/50"
                >
                  {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                  ) : (
                      <Moon className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Toggle Theme</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleFullscreen}
                    className="h-7 w-7 p-0 text-foreground dark:text-foreground hover:bg-accent/50 dark:hover:bg-accent/50"
                >
                  {isFullscreen ? (
                      <Minimize2 className="h-4 w-4" />
                  ) : (
                      <Maximize2 className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Toggle Fullscreen</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
  );
}