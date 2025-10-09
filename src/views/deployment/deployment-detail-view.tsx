import React from "react";
import {
  ArrowLeft,
  Circle,
  Play,
  Pause,
  RefreshCw,
  Settings,
  Trash2,
  ExternalLink,
  Clock,
  Cpu,
  HardDrive,
  Network,
  Activity,
  Terminal,
  FileText,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Database,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { ScrollArea } from "@/components/ui/scroll-area.tsx";
import { PolarTreeView } from "@/components/deployment-topology";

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

type Pod = {
  id: string;
  name: string;
  status: "running" | "pending" | "error";
  node: string;
  restarts: number;
  age: string;
  cpu: string;
  memory: string;
};

type Event = {
  id: string;
  type: "info" | "warning" | "error";
  message: string;
  timestamp: string;
  source: string;
};

type DeploymentDetailViewProps = {
  deployment: Deployment;
  onBack: () => void;
};

const mockPods: Pod[] = [
  {
    id: "1",
    name: "api-gateway-prod-7d9f8b6c-xk2m9",
    status: "running",
    node: "node-01.us-west-2",
    restarts: 0,
    age: "12d",
    cpu: "42%",
    memory: "1.8 GB",
  },
  {
    id: "2",
    name: "api-gateway-prod-7d9f8b6c-p4l7n",
    status: "running",
    node: "node-02.us-west-2",
    restarts: 1,
    age: "12d",
    cpu: "48%",
    memory: "2.1 GB",
  },
  {
    id: "3",
    name: "api-gateway-prod-7d9f8b6c-m8k5t",
    status: "running",
    node: "node-03.us-west-2",
    restarts: 0,
    age: "12d",
    cpu: "45%",
    memory: "2.0 GB",
  },
];

const mockEvents: Event[] = [
  {
    id: "1",
    type: "info",
    message: "Scaled deployment from 2 to 3 replicas",
    timestamp: "2 hours ago",
    source: "HorizontalPodAutoscaler",
  },
  {
    id: "2",
    type: "info",
    message: "Successfully pulled image api-gateway:v2.4.1",
    timestamp: "2 hours ago",
    source: "Kubelet",
  },
  {
    id: "3",
    type: "warning",
    message: "Pod api-gateway-prod-7d9f8b6c-p4l7n restarted due to memory pressure",
    timestamp: "8 hours ago",
    source: "Kubelet",
  },
  {
    id: "4",
    type: "info",
    message: "Deployment updated to version v2.4.1",
    timestamp: "2 days ago",
    source: "DeploymentController",
  },
];

const mockTopologyData = {
  id: "gateway-cluster-1",
  name: "Gateway Cluster",
  type: "cluster" as const,
  children: [
    {
      id: "deployment-1",
      name: "API Gateway",
      type: "deployment" as const,
      status: "healthy" as const,
      routeCount: 12,
      children: [
        {
          id: "route-1",
          name: "/api/users",
          type: "route" as const,
          protocol: "HTTPS",
          auth: "OIDC",
          children: [
            {
              id: "upstream-1",
              name: "user-service",
              type: "upstream" as const,
              weight: 100,
            },
          ],
        },
        {
          id: "route-2",
          name: "/api/orders",
          type: "route" as const,
          protocol: "HTTPS",
          auth: "JWT",
          children: [
            {
              id: "upstream-2",
              name: "order-service",
              type: "upstream" as const,
              weight: 80,
            },
            {
              id: "upstream-3",
              name: "order-service-v2",
              type: "upstream" as const,
              weight: 20,
            },
          ],
        },
        {
          id: "route-3",
          name: "/api/payments",
          type: "route" as const,
          protocol: "HTTPS",
          auth: "OIDC",
          children: [
            {
              id: "upstream-4",
              name: "payment-service",
              type: "upstream" as const,
              weight: 100,
            },
          ],
        },
      ],
    },
  ],
};

export function DeploymentDetailView({ deployment, onBack }: DeploymentDetailViewProps) {
  const [activeTab, setActiveTab] = React.useState<"overview" | "pods" | "events" | "config">("overview");
  const [hoveredNode, setHoveredNode] = React.useState<{ id: string; type: string } | null>(null);

  const getStatusColor = (status: DeploymentStatus | Pod["status"]) => {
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

  const getEventIcon = (type: Event["type"]) => {
    switch (type) {
      case "info":
        return <CheckCircle2 className="h-4 w-4 text-blue-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "error":
        return <Circle className="h-4 w-4 text-red-500 fill-current" />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-app-layout-editor">
      {/* Header */}
      <div className="border-b border-border bg-app-layout-sidebar">
        <div className="px-6 py-4">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-accent/50 rounded transition-colors"
              title="Back to deployments"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-xl font-semibold">{deployment.name}</h1>
                <span
                  className={cn(
                    "px-2 py-1 text-xs rounded-full capitalize",
                    getStatusBgColor(deployment.status)
                  )}
                >
                  {deployment.status}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>Version: {deployment.version}</span>
                <span>•</span>
                <span>Namespace: {deployment.namespace}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Last deployed {deployment.lastDeployed}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {deployment.status === "running" ? (
                <button className="px-3 py-2 text-sm border border-border rounded hover:bg-accent/50 transition-colors flex items-center gap-2">
                  <Pause className="h-4 w-4" />
                  Stop
                </button>
              ) : (
                <button className="px-3 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition-colors flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  Start
                </button>
              )}
              <button className="p-2 hover:bg-accent/50 rounded transition-colors">
                <RefreshCw className="h-4 w-4" />
              </button>
              <button className="p-2 hover:bg-accent/50 rounded transition-colors">
                <Settings className="h-4 w-4" />
              </button>
              <button className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-border -mb-4">
            {[
              { id: "overview", label: "Overview" },
              { id: "pods", label: "Pods" },
              { id: "events", label: "Events" },
              { id: "config", label: "Configuration" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  "px-4 py-2 text-sm transition-colors relative",
                  activeTab === tab.id
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Topology Visualization */}
              <div>
                <h2 className="text-lg font-semibold mb-4">Deployment Topology</h2>
                <div className="bg-app-layout-sidebar border border-border rounded-lg overflow-hidden" style={{ height: '500px' }}>
                  <PolarTreeView
                    data={mockTopologyData.children[0]}
                    width={1400}
                    height={500}
                    hoveredNode={hoveredNode}
                    setHoveredNode={setHoveredNode}
                  />
                </div>
              </div>

              {/* Quick Info */}
              <div>
                <h2 className="text-lg font-semibold mb-4">Deployment Information</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-app-layout-sidebar border border-border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Image</span>
                      <span className="text-sm font-medium">api-gateway:{deployment.version}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Strategy</span>
                      <span className="text-sm font-medium">RollingUpdate</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Min Ready</span>
                      <span className="text-sm font-medium">5 seconds</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Revision</span>
                      <span className="text-sm font-medium">12</span>
                    </div>
                  </div>

                  <div className="bg-app-layout-sidebar border border-border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Service Port</span>
                      <span className="text-sm font-medium">8080</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Target Port</span>
                      <span className="text-sm font-medium">8080</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Protocol</span>
                      <span className="text-sm font-medium">TCP</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Load Balancer</span>
                      <span className="text-sm font-medium flex items-center gap-1">
                        <Globe className="h-3 w-3" />
                        Enabled
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Running Pods Preview */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Running Pods</h2>
                  <button
                    onClick={() => setActiveTab("pods")}
                    className="text-sm text-primary hover:underline"
                  >
                    View all pods
                  </button>
                </div>
                <div className="space-y-2">
                  {mockPods.slice(0, 3).map((pod) => (
                    <div
                      key={pod.id}
                      className="bg-app-layout-sidebar border border-border rounded-lg p-3 flex items-center gap-4"
                    >
                      <Circle className={cn("h-2 w-2 fill-current flex-shrink-0", getStatusColor(pod.status))} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{pod.name}</div>
                        <div className="text-xs text-muted-foreground">{pod.node}</div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>CPU: {pod.cpu}</span>
                        <span>MEM: {pod.memory}</span>
                        <span>Restarts: {pod.restarts}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "pods" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Pods ({mockPods.length})</h2>
                <button className="px-3 py-2 text-sm border border-border rounded hover:bg-accent/50 transition-colors">
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
              {mockPods.map((pod) => (
                <div
                  key={pod.id}
                  className="bg-app-layout-sidebar border border-border rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <Circle className={cn("h-3 w-3 fill-current mt-1", getStatusColor(pod.status))} />
                      <div>
                        <h3 className="text-sm font-medium mb-1">{pod.name}</h3>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>Node: {pod.node}</span>
                          <span>•</span>
                          <span>Age: {pod.age}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-1 hover:bg-accent/50 rounded transition-colors">
                        <Terminal className="h-4 w-4" />
                      </button>
                      <button className="p-1 hover:bg-accent/50 rounded transition-colors">
                        <FileText className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="bg-background/50 rounded p-2">
                      <div className="text-xs text-muted-foreground mb-1">CPU</div>
                      <div className="text-sm font-medium">{pod.cpu}</div>
                    </div>
                    <div className="bg-background/50 rounded p-2">
                      <div className="text-xs text-muted-foreground mb-1">Memory</div>
                      <div className="text-sm font-medium">{pod.memory}</div>
                    </div>
                    <div className="bg-background/50 rounded p-2">
                      <div className="text-xs text-muted-foreground mb-1">Restarts</div>
                      <div className="text-sm font-medium">{pod.restarts}</div>
                    </div>
                    <div className="bg-background/50 rounded p-2">
                      <div className="text-xs text-muted-foreground mb-1">Status</div>
                      <div className={cn("text-sm font-medium capitalize", getStatusColor(pod.status))}>
                        {pod.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "events" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold mb-4">Recent Events</h2>
              <div className="space-y-3">
                {mockEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-app-layout-sidebar border border-border rounded-lg p-4 flex gap-3"
                  >
                    {getEventIcon(event.type)}
                    <div className="flex-1">
                      <div className="text-sm mb-1">{event.message}</div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{event.source}</span>
                        <span>•</span>
                        <span>{event.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "config" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-4">Environment Variables</h2>
                <div className="bg-app-layout-sidebar border border-border rounded-lg">
                  <div className="font-mono text-sm p-4 space-y-2">
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground w-48">NODE_ENV</span>
                      <span className="text-green-500">production</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground w-48">PORT</span>
                      <span className="text-green-500">8080</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground w-48">LOG_LEVEL</span>
                      <span className="text-green-500">info</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground w-48">DATABASE_URL</span>
                      <span className="text-yellow-500">***************</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-4">Resource Limits</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-app-layout-sidebar border border-border rounded-lg p-4 space-y-3">
                    <h3 className="text-sm font-medium">Requests</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">CPU</span>
                        <span>250m</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Memory</span>
                        <span>512Mi</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-app-layout-sidebar border border-border rounded-lg p-4 space-y-3">
                    <h3 className="text-sm font-medium">Limits</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">CPU</span>
                        <span>1000m</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Memory</span>
                        <span>2Gi</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
