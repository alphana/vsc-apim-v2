import React from "react";
import {
  ChevronDown,
  ChevronRight,
  File,
  Folder,
  Plus,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { ScrollArea } from "@/components/ui/scroll-area.tsx";

type TreeItem = {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: TreeItem[];
};

type SidebarProps = {
  activeView: string;
  isCollapsed: boolean;
};

const explorerItems: TreeItem[] = [
  {
    id: "apis",
    name: "APIs",
    type: "folder",
    children: [
      { id: "api-1", name: "User Service API", type: "file" },
      { id: "api-2", name: "Payment API", type: "file" },
      { id: "api-3", name: "Notification API", type: "file" },
    ],
  },
  {
    id: "services",
    name: "Backend Services",
    type: "folder",
    children: [
      { id: "service-1", name: "Authentication Service", type: "file" },
      { id: "service-2", name: "Data Processing", type: "file" },
    ],
  },
  {
    id: "gateways",
    name: "Gateways",
    type: "folder",
    children: [
      { id: "gateway-1", name: "Production Gateway", type: "file" },
      { id: "gateway-2", name: "Staging Gateway", type: "file" },
    ],
  },
];

function TreeNode({ item, level = 0 }: { item: TreeItem; level?: number }) {
  const [isExpanded, setIsExpanded] = React.useState(true);

  return (
    <div>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "w-full flex items-center gap-1 px-2 py-1 text-sm hover:bg-accent transition-colors",
          "text-foreground"
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
      >
        {item.type === "folder" && (
          <>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            <Folder className="h-4 w-4 text-blue-500" />
          </>
        )}
        {item.type === "file" && (
          <>
            <span className="w-4" />
            <File className="h-4 w-4 text-gray-400" />
          </>
        )}
        <span className="flex-1 text-left truncate">{item.name}</span>
      </button>
      {item.type === "folder" && isExpanded && item.children && (
        <div>
          {item.children.map((child) => (
            <TreeNode key={child.id} item={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ activeView, isCollapsed }: SidebarProps) {
  if (isCollapsed) return null;

  const getTitle = () => {
    switch (activeView) {
      case "gateway-clusters":
        return "GATEWAY CLUSTERS";
      case "explorer":
        return "EXPLORER";
      case "apis":
        return "API MANAGEMENT";
      case "services":
        return "BACKEND SERVICES";
      case "gateways":
        return "GATEWAYS";
      case "policies":
        return "POLICIES";
      case "analytics":
        return "ANALYTICS";
      case "auth":
        return "AUTHENTICATION";
      case "search":
        return "SEARCH";
      case "source-control":
        return "SOURCE CONTROL";
      case "settings":
        return "SETTINGS";
      default:
        return "EXPLORER";
    }
  };

  return (
    <div className="w-64 bg-app-layout-sidebar border-r border-border flex flex-col">
      <div className="h-9 flex items-center justify-between px-4 text-xs font-semibold text-muted-foreground border-b border-border">
        <span>{getTitle()}</span>
        <div className="flex gap-1">
          <button className="hover:bg-accent p-1 rounded">
            <Plus className="h-4 w-4" />
          </button>
          <button className="hover:bg-accent p-1 rounded">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="py-2">
          {activeView === "explorer" && (
            <>
              {explorerItems.map((item) => (
                <TreeNode key={item.id} item={item} />
              ))}
            </>
          )}
          {activeView === "apis" && (
            <div className="p-4 space-y-2">
              <div className="text-sm">
                <div className="font-semibold mb-2">Quick Actions</div>
                <button className="w-full text-left p-2 hover:bg-accent rounded text-sm">
                  Create New API
                </button>
                <button className="w-full text-left p-2 hover:bg-accent rounded text-sm">
                  Import OpenAPI Spec
                </button>
                <button className="w-full text-left p-2 hover:bg-accent rounded text-sm">
                  View All APIs
                </button>
              </div>
            </div>
          )}
          {activeView === "services" && (
            <div className="p-4">
              <div className="text-sm text-muted-foreground">
                Backend services list
              </div>
            </div>
          )}
          {activeView === "gateways" && (
            <div className="p-4">
              <div className="text-sm text-muted-foreground">
                Gateway configurations
              </div>
            </div>
          )}
          {activeView === "analytics" && (
            <div className="p-4">
              <div className="text-sm text-muted-foreground">
                Analytics dashboard
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
