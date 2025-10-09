import React from "react";
import {
  Search,
  Plus,
  Star,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { ScrollArea } from "@/components/ui/scroll-area.tsx";
import { Input } from "@/components/ui/input.tsx";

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

type GatewayClustersSidebarProps = {
  isCollapsed: boolean;
  onClusterSelect: (clusterId: string) => void;
};

// Mock data - bu gerçek uygulamada state management veya API'den gelecek
const mockClusters: GatewayCluster[] = [
  {
    id: "1",
    name: "Prod Inbound Gateway",
    status: "healthy",
    isFavorite: true,
    deploymentCount: 12,
    routeCount: 45,
    upstreamCount: 8,
    workloadsClustersCount: 3,
  },
  {
    id: "2",
    name: "AI Gateway",
    status: "healthy",
    isFavorite: true,
    deploymentCount: 8,
    routeCount: 23,
    upstreamCount: 5,
    workloadsClustersCount: 2,
  },
  {
    id: "3",
    name: "Partner Gateway",
    status: "warning",
    isFavorite: false,
    deploymentCount: 5,
    routeCount: 18,
    upstreamCount: 4,
    workloadsClustersCount: 1,
  },
  {
    id: "4",
    name: "Dev Environment",
    status: "error",
    isFavorite: false,
    deploymentCount: 3,
    routeCount: 12,
    upstreamCount: 2,
    workloadsClustersCount: 1,
  },
  {
    id: "5",
    name: "Staging Gateway",
    status: "healthy",
    isFavorite: false,
    deploymentCount: 7,
    routeCount: 28,
    upstreamCount: 6,
    workloadsClustersCount: 2,
  },
];

export { mockClusters };

export function GatewayClustersSidebar({ isCollapsed, onClusterSelect }: GatewayClustersSidebarProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCluster, setSelectedCluster] = React.useState<string | null>(null);

  if (isCollapsed) return null;

  const filteredClusters = mockClusters.filter((cluster) =>
    cluster.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleClusterClick = (clusterId: string) => {
    setSelectedCluster(clusterId);
    onClusterSelect(clusterId);
  };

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
    <div className="w-64 bg-app-layout-sidebar border-r border-border flex flex-col">
      {/* Header */}
      <div className="h-9 flex items-center justify-between px-4 text-xs font-semibold text-muted-foreground border-b border-border">
        <span>GATEWAY CLUSTERS</span>
        <span className="text-xs opacity-70">
          ({mockClusters.length}/10)
        </span>
      </div>

      {/* Search */}
      <div className="p-2 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search clusters..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 pl-8 bg-app-layout-input border-app-layout-input-border text-sm"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        {/* Cluster List */}
        <div className="py-2 border-b border-border">
          {filteredClusters.map((cluster) => (
            <button
              key={cluster.id}
              onClick={() => handleClusterClick(cluster.id)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent/50 transition-colors group"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Circle className={cn("h-3 w-3 fill-current", getStatusColor(cluster.status))} />
                <span className="truncate flex-1 text-left text-muted-foreground">
                  {cluster.name}
                </span>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {cluster.isFavorite && (
                  <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* New Cluster Button */}
        <div className="px-2 py-2">
          <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent/50 rounded transition-colors text-muted-foreground hover:text-foreground">
            <Plus className="h-4 w-4" />
            <span>New Cluster</span>
          </button>
        </div>
      </ScrollArea>
    </div>
  );
}
