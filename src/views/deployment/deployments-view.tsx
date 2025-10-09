import React from "react";
import {
  Search,
  Filter,
  RefreshCw,
  Plus,
  Circle,
  ChevronDown,
  MoreVertical,
  Play,
  Pause,
  Trash2,
  Settings,
  ExternalLink,
  Clock,
  Cpu,
  HardDrive,
  Network,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { ScrollArea } from "@/components/ui/scroll-area.tsx";
import { Input } from "@/components/ui/input.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";

type DeploymentStatus = "running" | "stopped" | "error" | "pending";

type Deployment = {
  id: string;
  name: string;
  status: DeploymentStatus;
  version: string;
  replicas: number;
  targetReplicas: number;
  uptime: string;
  cpu: string;
  memory: string;
  lastDeployed: string;
  namespace: string;
};

type DeploymentsViewProps = {
  clusterName: string;
  onDeploymentSelect: (deployment: Deployment) => void;
};

export type { Deployment };

const mockDeployments: Deployment[] = [
  {
    id: "1",
    name: "api-gateway-prod",
    status: "running",
    version: "v2.4.1",
    replicas: 3,
    targetReplicas: 3,
    uptime: "12d 4h",
    cpu: "45%",
    memory: "2.1 GB",
    lastDeployed: "2 hours ago",
    namespace: "production",
  },
  {
    id: "2",
    name: "auth-service",
    status: "running",
    version: "v1.8.2",
    replicas: 2,
    targetReplicas: 2,
    uptime: "8d 12h",
    cpu: "22%",
    memory: "1.5 GB",
    lastDeployed: "1 day ago",
    namespace: "production",
  },
  {
    id: "3",
    name: "payment-processor",
    status: "error",
    version: "v3.1.0",
    replicas: 1,
    targetReplicas: 3,
    uptime: "2h 15m",
    cpu: "78%",
    memory: "3.8 GB",
    lastDeployed: "2 hours ago",
    namespace: "production",
  },
  {
    id: "4",
    name: "notification-worker",
    status: "running",
    version: "v1.5.4",
    replicas: 4,
    targetReplicas: 4,
    uptime: "15d 2h",
    cpu: "18%",
    memory: "980 MB",
    lastDeployed: "5 days ago",
    namespace: "production",
  },
  {
    id: "5",
    name: "analytics-engine",
    status: "pending",
    version: "v2.0.0-beta",
    replicas: 0,
    targetReplicas: 2,
    uptime: "-",
    cpu: "-",
    memory: "-",
    lastDeployed: "just now",
    namespace: "staging",
  },
  {
    id: "6",
    name: "cache-service",
    status: "stopped",
    version: "v1.2.3",
    replicas: 0,
    targetReplicas: 0,
    uptime: "-",
    cpu: "-",
    memory: "-",
    lastDeployed: "3 days ago",
    namespace: "production",
  },
];

export function DeploymentsView({ clusterName, onDeploymentSelect }: DeploymentsViewProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("all");

  const getStatusColor = (status: DeploymentStatus) => {
    switch (status) {
      case "running":
        return "text-green-500";
      case "stopped":
        return "text-gray-500";
      case "error":
        return "text-red-500";
      case "pending":
        return "text-yellow-500";
      default:
        return "text-gray-400";
    }
  };

  const getStatusBgColor = (status: DeploymentStatus) => {
    switch (status) {
      case "running":
        return "bg-green-500/10 text-green-500";
      case "stopped":
        return "bg-gray-500/10 text-gray-500";
      case "error":
        return "bg-red-500/10 text-red-500";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  const filteredDeployments = mockDeployments.filter((deployment) => {
    const matchesSearch = deployment.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesStatus =
        selectedStatus === "all" || deployment.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: mockDeployments.length,
    running: mockDeployments.filter((d) => d.status === "running").length,
    stopped: mockDeployments.filter((d) => d.status === "stopped").length,
    error: mockDeployments.filter((d) => d.status === "error").length,
    pending: mockDeployments.filter((d) => d.status === "pending").length,
  };

  return (
      <div className="h-full flex flex-col bg-app-layout-editor">
        {/* Header */}
        <div className="border-b border-border bg-app-layout-sidebar">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl font-semibold mb-1">Deployments</h1>
                <p className="text-sm text-muted-foreground">
                  {clusterName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-2 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  New Deployment
                </button>
                <button className="p-2 hover:bg-accent/50 rounded transition-colors">
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-5 gap-3">
              <button
                  onClick={() => setSelectedStatus("all")}
                  className={cn(
                      "p-3 rounded border transition-colors text-left",
                      selectedStatus === "all"
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-accent/50"
                  )}
              >
                <div className="text-xs text-muted-foreground mb-1">Total</div>
                <div className="text-2xl font-semibold">{stats.total}</div>
              </button>
              <button
                  onClick={() => setSelectedStatus("running")}
                  className={cn(
                      "p-3 rounded border transition-colors text-left",
                      selectedStatus === "running"
                          ? "border-green-500 bg-green-500/10"
                          : "border-border hover:bg-accent/50"
                  )}
              >
                <div className="text-xs text-muted-foreground mb-1">Running</div>
                <div className="text-2xl font-semibold text-green-500">
                  {stats.running}
                </div>
              </button>
              <button
                  onClick={() => setSelectedStatus("pending")}
                  className={cn(
                      "p-3 rounded border transition-colors text-left",
                      selectedStatus === "pending"
                          ? "border-yellow-500 bg-yellow-500/10"
                          : "border-border hover:bg-accent/50"
                  )}
              >
                <div className="text-xs text-muted-foreground mb-1">Pending</div>
                <div className="text-2xl font-semibold text-yellow-500">
                  {stats.pending}
                </div>
              </button>
              <button
                  onClick={() => setSelectedStatus("error")}
                  className={cn(
                      "p-3 rounded border transition-colors text-left",
                      selectedStatus === "error"
                          ? "border-red-500 bg-red-500/10"
                          : "border-border hover:bg-accent/50"
                  )}
              >
                <div className="text-xs text-muted-foreground mb-1">Error</div>
                <div className="text-2xl font-semibold text-red-500">
                  {stats.error}
                </div>
              </button>
              <button
                  onClick={() => setSelectedStatus("stopped")}
                  className={cn(
                      "p-3 rounded border transition-colors text-left",
                      selectedStatus === "stopped"
                          ? "border-gray-500 bg-gray-500/10"
                          : "border-border hover:bg-accent/50"
                  )}
              >
                <div className="text-xs text-muted-foreground mb-1">Stopped</div>
                <div className="text-2xl font-semibold text-gray-500">
                  {stats.stopped}
                </div>
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="px-6 pb-4 flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                  type="text"
                  placeholder="Search deployments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-app-layout-input border-app-layout-input-border"
              />
            </div>
            <button className="px-3 py-2 text-sm border border-border rounded hover:bg-accent/50 transition-colors flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </button>
          </div>
        </div>

        {/* Deployments List */}
        <ScrollArea className="flex-1">
          <div className="p-6">
            <div className="space-y-3">
              {filteredDeployments.map((deployment) => (
                  <div
                      key={deployment.id}
                      className="bg-app-layout-sidebar border border-border rounded-lg p-4 hover:border-primary/50 transition-colors cursor-pointer"
                      onClick={() => onDeploymentSelect(deployment)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <Circle
                            className={cn(
                                "h-3 w-3 fill-current mt-1 flex-shrink-0",
                                getStatusColor(deployment.status)
                            )}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-base font-medium">
                              {deployment.name}
                            </h3>
                            <span
                                className={cn(
                                    "px-2 py-0.5 text-xs rounded-full capitalize",
                                    getStatusBgColor(deployment.status)
                                )}
                            >
                          {deployment.status}
                        </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Version: {deployment.version}</span>
                            <span>•</span>
                            <span>Namespace: {deployment.namespace}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                              {deployment.lastDeployed}
                        </span>
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1 hover:bg-accent/50 rounded transition-colors">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Settings className="h-4 w-4 mr-2" />
                            Configure
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {deployment.status === "running" ? (
                              <DropdownMenuItem>
                                <Pause className="h-4 w-4 mr-2" />
                                Stop
                              </DropdownMenuItem>
                          ) : (
                              <DropdownMenuItem>
                                <Play className="h-4 w-4 mr-2" />
                                Start
                              </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-500">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-4 gap-4 mt-3 pt-3 border-t border-border">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-500/10 rounded">
                          <Network className="h-4 w-4 text-blue-500" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">
                            Replicas
                          </div>
                          <div className="text-sm font-medium">
                            {deployment.replicas}/{deployment.targetReplicas}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-green-500/10 rounded">
                          <Cpu className="h-4 w-4 text-green-500" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">CPU</div>
                          <div className="text-sm font-medium">
                            {deployment.cpu}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-purple-500/10 rounded">
                          <HardDrive className="h-4 w-4 text-purple-500" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">
                            Memory
                          </div>
                          <div className="text-sm font-medium">
                            {deployment.memory}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-orange-500/10 rounded">
                          <Clock className="h-4 w-4 text-orange-500" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">
                            Uptime
                          </div>
                          <div className="text-sm font-medium">
                            {deployment.uptime}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
              ))}
            </div>

            {filteredDeployments.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-muted-foreground mb-2">
                    No deployments found
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Try adjusting your search or filter criteria
                  </p>
                </div>
            )}
          </div>
        </ScrollArea>
      </div>
  );
}
