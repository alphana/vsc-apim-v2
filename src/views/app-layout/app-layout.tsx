import React from "react";
import {ActivityBar, activityBarItems} from "./activity-bar.tsx";
import { Sidebar } from "./sidebar.tsx";
import { GatewayClustersSidebar, mockClusters } from "./gateway-clusters-sidebar.tsx";
import { CurrentClusterSidebar } from "./current-cluster-sidebar.tsx";
import { DeploymentsView, type Deployment } from "../deployment/deployments-view.tsx";
import { DeploymentDetailView } from "../deployment/deployment-detail-view.tsx";
import { TitleBar } from "./title-bar.tsx";
import { EditorTabs, EditorTab } from "./editor-tabs.tsx";
import { StatusBar } from "./status-bar.tsx";

type AppLayoutProps = {
  children?: React.ReactNode;
};

// @ts-ignore
export function AppLayout({ children }: AppLayoutProps) {
  const [activeView, setActiveView] = React.useState("gateway-clusters");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isActivityBarExpanded, setIsActivityBarExpanded] = React.useState(false);
  const [selectedClusterId, setSelectedClusterId] = React.useState<string | null>(null);
  const [currentClusterView, setCurrentClusterView] = React.useState<string | null>(null);
  const [selectedDeployment, setSelectedDeployment] = React.useState<Deployment | null>(null);

  const [tabs, setTabs] = React.useState<EditorTab[]>([
    { id: "welcome", title: "Welcome", menuId: "gateway-clusters", isDirty: false },
    { id: "api-overview", title: "API Overview", menuId: "apis", isDirty: false },
  ]);
  const [activeTab, setActiveTab] = React.useState("welcome");
  const filteredTabs = tabs.filter((tab) => tab.menuId === activeView);


  const findExistingTab = (menuId: string, clusterId?: string) => {
    return tabs.find((tab) => {
      if (menuId === "gateway-clusters" && clusterId) {
        return tab.menuId === menuId && tab.id.includes(`deployments-${clusterId}`);
      }
      return tab.menuId === menuId;
    });
  };
  const handleActivityClick = (id: string) => {
    if (activeView === id) {
      setIsSidebarCollapsed(!isSidebarCollapsed);
    } else {
      setActiveView(id);
      setIsSidebarCollapsed(false);
      if (id !== "gateway-clusters") {
        setSelectedClusterId(null);
        setCurrentClusterView(null);
        // Mevcut sekme kontrolü
        const existingTab = findExistingTab(id);
        if (existingTab) {
          setActiveTab(existingTab.id); // Var olan sekmeye yönlendir
        } else {
          const newTab: EditorTab = {
            id: `${id}-${Date.now()}`,
            title: activityBarItems.find((item) => item.id === id)?.label || id,
            menuId: id,
            isDirty: false,
          };
          setTabs((prev) => [...prev, newTab]);
          setActiveTab(newTab.id);
        }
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
    if (actionId === "deployments" && selectedClusterId) {
      const cluster = mockClusters.find((c) => c.id === selectedClusterId);
      // Mevcut sekme kontrolü
      const existingTab = findExistingTab("gateway-clusters", selectedClusterId);
      if (existingTab) {
        setActiveTab(existingTab.id); // Var olan sekmeye yönlendir
      } else {
        const newTab: EditorTab = {
          id: `deployments-${selectedClusterId}-${Date.now()}`,
          title: `Deployments: ${cluster?.name}`,
          menuId: "gateway-clusters",
          isDirty: false,
        };
        setTabs((prev) => [...prev, newTab]);
        setActiveTab(newTab.id);
      }
    }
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
    <div className="h-screen flex flex-col bg-app-layout-bg">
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
              className={`flex h-screen absolute inset-0 transition-transform duration-300 ease-in-out ${
                selectedClusterId ? "-translate-x-full" : "translate-x-0"
              }`}
            >
              <GatewayClustersSidebar
                isCollapsed={isSidebarCollapsed}
                onClusterSelect={handleClusterSelect}
              />
            </div>
            <div
              className={`flex h-screen absolute inset-0 transition-transform duration-300 ease-in-out ${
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
              tabs={filteredTabs}
              activeTab={activeTab}
              onTabClick={setActiveTab}
              onTabClose={handleTabClose}
          />
          <div className="flex-1 overflow-auto bg-app-layout-editor">
            {tabs.map((tab) =>
                tab.id === activeTab &&
                tab.menuId === "gateway-clusters" &&
                currentClusterView === "deployments" &&
                selectedClusterId ? (
                    selectedDeployment ? (
                        <DeploymentDetailView
                            key={tab.id}
                            deployment={selectedDeployment}
                            onBack={handleBackToDeployments}
                        />
                    ) : (
                        <DeploymentsView
                            key={tab.id}
                            clusterName={mockClusters.find((c) => c.id === selectedClusterId)?.name || ""}
                            onDeploymentSelect={handleDeploymentSelect}
                        />
                    )
                ) : tab.id === activeTab ? (
                    <div key={tab.id} className="p-4">
                      {tab.title} Content
                    </div>
                ) : null
            )}
          </div>
        </div>

      </div>

      <StatusBar branch="main" errors={0} warnings={0} status="connected" />
    </div>
  );
}
