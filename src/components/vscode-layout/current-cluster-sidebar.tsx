import React from "react";
import {
  ArrowLeft,
  Circle,
  Package,
  Route,
  Zap,
  Monitor,
  BarChart3,
  FileText,
  Settings,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

type GatewayCluster = {
  id: string;
  name: string;
  status: "healthy" | "warning" | "error";
  isFavorite: boolean;
  deploymentCount: number;
  routeCount: number;
  upstreamCount: number;
  workloadsClustersCount: number;
};

type CurrentClusterSidebarProps = {
  cluster: GatewayCluster;
  onBack: () => void;
  onActionClick: (actionId: string) => void;
};

const clusterActions = [
  { id: "deployments", label: "Deployments", icon: Package },
  { id: "routes", label: "Routes", icon: Route },
  { id: "upstream", label: "Upstream Services", icon: Zap },
  { id: "workloads", label: "Workloads Clusters", icon: Monitor },
  { id: "metrics", label: "Metrics", icon: BarChart3 },
  { id: "logs", label: "Logs", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
];

export function CurrentClusterSidebar({ cluster, onBack, onActionClick }: CurrentClusterSidebarProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "text-green-500";
      case "warning":
        return "text-yellow-500";
      case "error":
        return "text-red-500";
      default:
        return "text-gray-400";
    }
  };

  return (
    <div className="w-64 bg-vscode-sidebar border-r border-border flex flex-col">
      {/* Header with Back Button */}
      <div className="h-9 flex items-center gap-2 px-2 text-xs font-semibold text-muted-foreground border-b border-border">
        <button
          onClick={onBack}
          className="p-1 hover:bg-accent/50 rounded transition-colors"
          title="Back to clusters"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="flex-1">CURRENT CLUSTER</span>
      </div>

      <ScrollArea className="flex-1">
        {/* Cluster Info */}
        <div className="px-3 py-4 border-b border-border">
          <div className="flex items-center gap-2 mb-3">
            <Circle
              className={cn(
                "h-3 w-3 fill-current flex-shrink-0",
                getStatusColor(cluster.status)
              )}
            />
            <span className="text-sm font-semibold truncate">
              {cluster.name}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-background/50 rounded p-2">
              <div className="text-muted-foreground mb-1">Status</div>
              <div className={cn("font-medium capitalize", getStatusColor(cluster.status))}>
                {cluster.status}
              </div>
            </div>
            <div className="bg-background/50 rounded p-2">
              <div className="text-muted-foreground mb-1">Favorite</div>
              <div className="font-medium">
                {cluster.isFavorite ? "Yes" : "No"}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="px-3 py-3 border-b border-border">
          <div className="text-xs font-semibold text-muted-foreground mb-2">
            QUICK STATS
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Deployments</span>
              <span className="font-medium">{cluster.deploymentCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Routes</span>
              <span className="font-medium">{cluster.routeCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Upstreams</span>
              <span className="font-medium">{cluster.upstreamCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Workload Clusters</span>
              <span className="font-medium">{cluster.workloadsClustersCount}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="py-2">
          <div className="px-3 py-2 text-xs font-semibold text-muted-foreground">
            ACTIONS
          </div>
          <div>
            {clusterActions.map((action) => {
              let count = 0;
              if (action.id === "deployments") count = cluster.deploymentCount;
              else if (action.id === "routes") count = cluster.routeCount;
              else if (action.id === "upstream") count = cluster.upstreamCount;
              else if (action.id === "workloads") count = cluster.workloadsClustersCount;

              return (
                <button
                  key={action.id}
                  onClick={() => onActionClick(action.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent/50 transition-colors group"
                >
                  <action.icon className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                  <span className="flex-1 text-left text-muted-foreground group-hover:text-foreground">
                    {action.label}
                  </span>
                  {count > 0 && (
                    <span className="text-xs text-muted-foreground group-hover:text-foreground">
                      {count}
                    </span>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100" />
                </button>
              );
            })}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
