import React from "react";
import { GitBranch, AlertCircle, CheckCircle, Wifi } from "lucide-react";
import { cn } from "@/lib/utils.ts";

type StatusBarProps = {
  branch?: string;
  errors?: number;
  warnings?: number;
  status?: "connected" | "disconnected";
};

export function StatusBar({
  // branch = "",
  // errors = 0,
  // warnings = 0,
  // status = "connected",
}: StatusBarProps) {
  return (
    <div className="h-6 bg-activitybar text-white flex items-center justify-between px-2 text-xs select-none">
      {/*<div className="flex items-center gap-4">*/}
      {/*  <div className="flex items-center gap-1">*/}
      {/*    <GitBranch className="h-3 w-3" />*/}
      {/*    <span>{branch}</span>*/}
      {/*  </div>*/}

      {/*  {errors > 0 && (*/}
      {/*    <div className="flex items-center gap-1 text-red-400">*/}
      {/*      <AlertCircle className="h-3 w-3" />*/}
      {/*      <span>{errors}</span>*/}
      {/*    </div>*/}
      {/*  )}*/}

      {/*  {warnings > 0 && (*/}
      {/*    <div className="flex items-center gap-1 text-yellow-400">*/}
      {/*      <AlertCircle className="h-3 w-3" />*/}
      {/*      <span>{warnings}</span>*/}
      {/*    </div>*/}
      {/*  )}*/}

      {/*  <div*/}
      {/*    className={cn(*/}
      {/*      "flex items-center gap-1",*/}
      {/*      status === "connected" ? "text-green-400" : "text-red-400"*/}
      {/*    )}*/}
      {/*  >*/}
      {/*    <Wifi className="h-3 w-3" />*/}
      {/*    <span>{status === "connected" ? "Connected" : "Disconnected"}</span>*/}
      {/*  </div>*/}
      {/*</div>*/}

      {/*<div className="flex items-center gap-4">*/}
      {/*  */}
      {/*  <div className="flex items-center gap-1">*/}
      {/*    <CheckCircle className="h-3 w-3 text-green-400" />*/}
      {/*    <span>Ready</span>*/}
      {/*  </div>*/}
      {/*</div>*/}
    </div>
  );
}
