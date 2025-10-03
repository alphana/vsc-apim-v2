import React from "react";
import { ActivityBar } from "./activity-bar";
import { Sidebar } from "./sidebar";
import { GatewayClustersSidebar, mockClusters } from "./gateway-clusters-sidebar";
import { CurrentClusterSidebar } from "./current-cluster-sidebar";
import { DeploymentsView, type Deployment } from "./deployments-view";
import { DeploymentDetailView } from "./deployment-detail-view";
import { TitleBar } from "./title-bar";
import { EditorTabs, EditorTab } from "./editor-tabs";
import { StatusBar } from "./status-bar";

type VSCodeLayoutProps = {
  children: React.ReactNode;
};

export function VSCodeLayout({ children }: VSCodeLayoutProps) {
  const [activeView, setActiveView] = React.useState("gateway-clusters");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isActivityBarExpanded, setIsActivityBarExpanded] = React.useState(false);
  const [selectedClusterId, setSelectedClusterId] = React.useState<string | null>(null);
  const [currentClusterView, setCurrentClusterView] = React.useState<string | null>(null);
  const [selectedDeployment, setSelectedDeployment] = React.useState<Deployment | null>(null);
  const [tabs, setTabs] = React.useState<EditorTab[]>([
    { id: "welcome", title: "Welcome", isDirty: false },
    { id: "api-overview", title: "API Overview", isDirty: false },
  ]);
  const [activeTab, setActiveTab] = React.useState("welcome");

  const handleActivityClick = (id: string) => {
    if (activeView === id) {
      setIsSidebarCollapsed(!isSidebarCollapsed);
    } else {
      setActiveView(id);
      setIsSidebarCollapsed(false);
      if (id !== "gateway-clusters") {
        setSelectedClusterId(null);
      }
    }
  };

  const handleClusterSelect = (clusterId: string) => {
    setSelectedClusterId(clusterId);
  };

  const handleBackToClusters = () => {
    setSelectedClusterId(null);
    setCurrentClusterView(null);
  };

  const handleActionClick = (actionId: string) => {
    setCurrentClusterView(actionId);
    setSelectedDeployment(null);
  };

  const handleDeploymentSelect = (deployment: Deployment) => {
    setSelectedDeployment(deployment);
  };

  const handleBackToDeployments = () => {
    setSelectedDeployment(null);
  };

  const handleTabClose = (id: string) => {
    const newTabs = tabs.filter((tab) => tab.id !== id);
    setTabs(newTabs);
    if (activeTab === id && newTabs.length > 0) {
      setActiveTab(newTabs[0].id);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-vscode-bg">
      <TitleBar onToggleActivityBar={() => setIsActivityBarExpanded(!isActivityBarExpanded)} />

      <div className="flex-1 flex overflow-hidden">
        <ActivityBar
          activeItem={activeView}
          onItemClick={handleActivityClick}
          isExpanded={isActivityBarExpanded}
        />

        {activeView === "gateway-clusters" ? (
          <div className="relative w-64 overflow-hidden">
            <div
              className={`absolute inset-0 transition-transform duration-300 ease-in-out ${
                selectedClusterId ? "-translate-x-full" : "translate-x-0"
              }`}
            >
              <GatewayClustersSidebar
                isCollapsed={isSidebarCollapsed}
                onClusterSelect={handleClusterSelect}
              />
            </div>
            <div
              className={`absolute inset-0 transition-transform duration-300 ease-in-out ${
                selectedClusterId ? "translate-x-0" : "translate-x-full"
              }`}
            >
              {selectedClusterId && (
                <CurrentClusterSidebar
                  cluster={mockClusters.find((c) => c.id === selectedClusterId)!}
                  onBack={handleBackToClusters}
                  onActionClick={handleActionClick}
                />
              )}
            </div>
          </div>
        ) : (
          <Sidebar activeView={activeView} isCollapsed={isSidebarCollapsed} />
        )}

        <div className="flex-1 flex flex-col">
          <EditorTabs
            tabs={tabs}
            activeTab={activeTab}
            onTabClick={setActiveTab}
            onTabClose={handleTabClose}
          />

          <div className="flex-1 overflow-auto bg-vscode-editor">
            {currentClusterView === "deployments" && selectedClusterId ? (
              selectedDeployment ? (
                <DeploymentDetailView
                  deployment={selectedDeployment}
                  onBack={handleBackToDeployments}
                />
              ) : (
                <DeploymentsView
                  clusterName={mockClusters.find((c) => c.id === selectedClusterId)?.name || ""}
                  onDeploymentSelect={handleDeploymentSelect}
                />
              )
            ) : (
              children
            )}
          </div>
        </div>
      </div>

      <StatusBar branch="main" errors={0} warnings={0} status="connected" />
    </div>
  );
}
