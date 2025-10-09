import React from "react";
import { X, Circle } from "lucide-react";
import { cn } from "@/lib/utils.ts";

export type EditorTab = {
  id: string;
  title: string;
  menuId: string;
  isDirty?: boolean;
};

type EditorTabsProps = {
  tabs: EditorTab[];
  activeTab: string;
  onTabClick: (id: string) => void;
  onTabClose: (id: string) => void;
};

export function EditorTabs({
  tabs,
  activeTab,
  onTabClick,
  onTabClose,
}: EditorTabsProps) {
  return (
    <div className="h-9 bg-app-layout-editor border-b border-border flex items-center overflow-x-auto">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={cn(
            "h-full flex items-center gap-2 px-3 border-r border-border cursor-pointer group",
            "hover:bg-accent transition-colors min-w-[120px] max-w-[200px]",
            activeTab === tab.id && "bg-app-layout-bg"
          )}
          onClick={() => onTabClick(tab.id)}
        >
          {activeTab === tab.id && (
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary" />
          )}
          <span className="text-sm truncate flex-1">{tab.title}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTabClose(tab.id);
            }}
            className="opacity-0 group-hover:opacity-100 hover:bg-muted rounded p-0.5 transition-opacity"
          >
            {tab.isDirty ? (
              <Circle className="h-3 w-3 fill-current" />
            ) : (
              <X className="h-3 w-3" />
            )}
          </button>
        </div>
      ))}
    </div>
  );
}
