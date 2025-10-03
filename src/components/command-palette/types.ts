import { Video as LucideIcon } from "lucide-react";

export type CommandCategory =
  | "api"
  | "service"
  | "gateway"
  | "policy"
  | "analytics"
  | "auth"
  | "general"
  | "navigation"
  | "settings";

export type Command = {
  id: string;
  label: string;
  description?: string;
  category: CommandCategory;
  icon?: LucideIcon;
  keywords?: string[];
  action: () => void;
  shortcut?: string;
};

export type CommandGroup = {
  category: CommandCategory;
  label: string;
  commands: Command[];
};
