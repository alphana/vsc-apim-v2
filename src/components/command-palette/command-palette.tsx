import React, { useState, useEffect, useMemo } from "react";
import { Search, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { allCommands, categoryLabels } from "./commands";
import { Command, CommandCategory } from "./types";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredCommands = useMemo(() => {
    if (!search) return allCommands;

    const searchLower = search.toLowerCase();
    return allCommands.filter((cmd) => {
      const matchLabel = cmd.label.toLowerCase().includes(searchLower);
      const matchDescription = cmd.description?.toLowerCase().includes(searchLower);
      const matchKeywords = cmd.keywords?.some((k) =>
          k.toLowerCase().includes(searchLower)
      );
      const matchCategory = categoryLabels[cmd.category]
          .toLowerCase()
          .includes(searchLower);

      return matchLabel || matchDescription || matchKeywords || matchCategory;
    });
  }, [search]);

  const groupedCommands = useMemo(() => {
    const groups: Record<CommandCategory, Command[]> = {
      api: [],
      service: [],
      gateway: [],
      policy: [],
      analytics: [],
      auth: [],
      general: [],
      navigation: [],
      settings: [],
    };

    filteredCommands.forEach((cmd) => {
      groups[cmd.category].push(cmd);
    });

    return Object.entries(groups).filter(([_, commands]) => commands.length > 0);
  }, [filteredCommands]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  useEffect(() => {
    if (!open) {
      setSearch("");
      setSelectedIndex(0);
    }
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
          prev < filteredCommands.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        executeCommand(filteredCommands[selectedIndex]);
      }
    }
  };

  const executeCommand = (command: Command) => {
    command.action();
    onOpenChange(false);
  };

  let currentIndex = 0;

  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="p-0 max-w-2xl top-[20%] translate-y-0 bg-background dark:bg-background text-foreground dark:text-foreground">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <Search className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
              <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command or search..."
                  className="border-0 focus-visible:ring-0 shadow-none h-8 px-0 bg-background dark:bg-background text-foreground dark:text-foreground"
                  autoFocus
              />
              <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground opacity-100 sm:flex">
                ESC
              </kbd>
            </div>

            <ScrollArea className="max-h-[400px]">
              {filteredCommands.length === 0 ? (
                  <div className="py-8 text-center text-sm text-muted-foreground dark:text-muted-foreground">
                    No commands found
                  </div>
              ) : (
                  <div className="py-2">
                    {groupedCommands.map(([category, commands]) => {
                      const categoryStart = currentIndex;
                      const categoryCommands = commands.map((cmd, idx) => {
                        const globalIndex = currentIndex++;
                        console.debug(idx);
                        return (
                            <CommandItem
                                key={cmd.id}
                                command={cmd}
                                isSelected={globalIndex === selectedIndex}
                                onSelect={() => executeCommand(cmd)}
                                onHover={() => setSelectedIndex(globalIndex)}
                            />
                        );
                      });

                      return (
                          <div key={category} className="mb-2">
                            <div className="px-4 py-2 text-xs font-semibold text-muted-foreground dark:text-muted-foreground">
                              {categoryLabels[category as CommandCategory]}
                            </div>
                            {categoryCommands}
                          </div>
                      );
                    })}
                  </div>
              )}
            </ScrollArea>

            <div className="border-t px-4 py-2 text-xs text-muted-foreground dark:text-muted-foreground flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <kbd className="pointer-events-none h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground opacity-100 inline-flex">
                    ↑↓
                  </kbd>
                  <span className="text-foreground dark:text-foreground">Navigate</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="pointer-events-none h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground opacity-100 inline-flex">
                    ↵
                  </kbd>
                  <span className="text-foreground dark:text-foreground">Select</span>
                </div>
              </div>
              <div className="text-muted-foreground dark:text-muted-foreground">
                {filteredCommands.length} commands
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
  );
}

type CommandItemProps = {
  command: Command;
  isSelected: boolean;
  onSelect: () => void;
  onHover: () => void;
};

function CommandItem({
                       command,
                       isSelected,
                       onSelect,
                       onHover,
                     }: CommandItemProps) {
  const Icon = command.icon;

  return (
      <button
          onClick={onSelect}
          onMouseEnter={onHover}
          className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors",
              "hover:bg-accent dark:hover:bg-accent",
              isSelected && "bg-accent dark:bg-accent"
          )}
      >
        {Icon && <Icon className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />}
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm text-foreground dark:text-foreground">
            {command.label}
          </div>
          {command.description && (
              <div className="text-xs text-muted-foreground dark:text-muted-foreground truncate">
                {command.description}
              </div>
          )}
        </div>
        {command.shortcut && (
            <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground">
              {command.shortcut}
            </kbd>
        )}
        {isSelected && <ChevronRight className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />}
      </button>
  );
}