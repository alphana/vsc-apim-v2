import {
  Files,
  Search,
  GitBranch,
  Database,
  Settings,
  Box,
  Route,
  Shield,
  Activity,
  Key,
  ChevronRight,
  ChevronLeft,
  Network,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";

export type ActivityBarItem = {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
};

export const activityBarItems: ActivityBarItem[] = [
  { id: "gateway-clusters", icon: Network, label: "Gateway Clusters" },
  { id: "explorer", icon: Files, label: "Explorer" },
  { id: "apis", icon: Route, label: "APIs" },
  { id: "services", icon: Box, label: "Services" },
  { id: "gateways", icon: Database, label: "Gateways" },
  { id: "policies", icon: Shield, label: "Policies" },
  { id: "analytics", icon: Activity, label: "Analytics" },
  { id: "auth", icon: Key, label: "Authentication" },
  { id: "search", icon: Search, label: "Search" },
  { id: "source-control", icon: GitBranch, label: "Source Control" },
  { id: "settings", icon: Settings, label: "Settings" },
];

type ActivityBarProps = {
  activeItem: string;
  onItemClick: (id: string) => void;
  isExpanded: boolean;
};

export function ActivityBar({ activeItem, onItemClick, isExpanded }: ActivityBarProps) {
  return (
      <div
          className={cn(
              "bg-activitybar flex flex-col py-2 transition-all duration-300 ease-in-out relative",
              isExpanded ? "w-56" : "w-12"
          )}
      >
        <div className="space-y-1 px-1">
          {isExpanded ? (
              activityBarItems.map((item) => (
                  <button
                      key={item.id}
                      onClick={() => onItemClick(item.id)}
                      className={cn(
                          "w-full h-10 flex items-center gap-3 px-3 rounded transition-colors relative group",
                          "hover:bg-accent/50 dark:hover:bg-accent/50",
                          activeItem === item.id && "bg-accent/50 dark:bg-accent/50"
                      )}
                  >
                    {activeItem === item.id && (
                        <div className="absolute left-0 w-0.5 h-10 bg-foreground dark:bg-foreground rounded-r" />
                    )}
                    <item.icon
                        className={cn(
                            "h-5 w-5 flex-shrink-0",
                            activeItem === item.id
                                ? "text-foreground dark:text-foreground"
                                : "text-muted-foreground dark:text-muted-foreground group-hover:text-foreground dark:group-hover:text-foreground"
                        )}
                    />
                    <span
                        className={cn(
                            "text-sm font-medium transition-opacity",
                            activeItem === item.id
                                ? "text-foreground dark:text-foreground"
                                : "text-muted-foreground dark:text-muted-foreground group-hover:text-foreground dark:group-hover:text-foreground"
                        )}
                    >
                {item.label}
              </span>
                  </button>
              ))
          ) : (
              <TooltipProvider delayDuration={0}>
                {activityBarItems.map((item) => (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>
                        <button
                            onClick={() => onItemClick(item.id)}
                            className={cn(
                                "w-10 h-10 flex items-center justify-center transition-colors relative rounded",
                                "hover:bg-accent/50 dark:hover:bg-accent/50",
                                activeItem === item.id && "bg-accent/50 dark:bg-accent/50"
                            )}
                        >
                          {activeItem === item.id && (
                              <div className="absolute left-0 w-0.5 h-10 bg-foreground dark:bg-foreground rounded-r" />
                          )}
                          <item.icon
                              className={cn(
                                  "h-5 w-5",
                                  activeItem === item.id
                                      ? "text-foreground dark:text-foreground"
                                      : "text-muted-foreground dark:text-muted-foreground"
                              )}
                          />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        <p>{item.label}</p>
                      </TooltipContent>
                    </Tooltip>
                ))}
              </TooltipProvider>
          )}
        </div>
      </div>
  );
}