import React, { useState, useEffect, useMemo, useRef } from "react";
import { Search, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { allCommands, categoryLabels } from "./commands";
import { Command, CommandCategory } from "./types";

export function InlineCommandPalette() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredCommands = useMemo(() => {
    if (!search) return [];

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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsExpanded(true);
        setTimeout(() => inputRef.current?.focus(), 0);
      }

      if (e.key === "Escape" && isExpanded) {
        setIsExpanded(false);
        setSearch("");
        inputRef.current?.blur();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
      ) {
        setIsExpanded(false);
        setSearch("");
      }
    };

    if (isExpanded) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isExpanded]);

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
    setIsExpanded(false);
    setSearch("");
    inputRef.current?.blur();
  };

  let currentIndex = 0;

  return (
      <div ref={containerRef} className="relative">
        <div
            className={cn(
                "flex items-center gap-2 bg-background dark:bg-background rounded transition-all duration-200 border border-border",
                isExpanded ? "w-[600px]" : "w-[400px]",
                "hover:bg-accent/50 dark:hover:bg-accent/50"
            )}
        >
          <div className="flex items-center gap-2 px-3 py-1 flex-1">
            <Search className="h-3.5 w-3.5 text-muted-foreground dark:text-muted-foreground" />
            <Input
                ref={inputRef}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (!isExpanded) setIsExpanded(true);
                }}
                onFocus={() => setIsExpanded(true)}
                onKeyDown={handleKeyDown}
                placeholder="Search commands... (Ctrl+K)"
                className="border-0 focus-visible:ring-0 shadow-none h-6 px-0 bg-transparent text-foreground dark:text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground text-sm"
            />
            {!isExpanded && (
                <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground sm:flex">
                  ⌘K
                </kbd>
            )}
          </div>
        </div>

        {isExpanded && search && filteredCommands.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-background dark:bg-background border border-border rounded-lg shadow-2xl z-50 overflow-hidden">
              <ScrollArea className="max-h-[400px]">
                <div className="py-2">
                  {filteredCommands.length === 0 ? (
                      <div className="py-8 text-center text-sm text-muted-foreground dark:text-muted-foreground">
                        No commands found
                      </div>
                  ) : (
                      groupedCommands.map(([category, commands]) => {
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
                      })
                  )}
                </div>
              </ScrollArea>

              <div className="border-t px-4 py-2 text-xs text-muted-foreground dark:text-muted-foreground flex items-center justify-between bg-muted dark:bg-muted">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <kbd className="pointer-events-none h-5 select-none items-center gap-1 rounded border border-border bg-background dark:bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground inline-flex">
                      ↑↓
                    </kbd>
                    <span className="text-foreground dark:text-foreground">Navigate</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <kbd className="pointer-events-none h-5 select-none items-center gap-1 rounded border border-border bg-background dark:bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground inline-flex">
                      ↵
                    </kbd>
                    <span className="text-foreground dark:text-foreground">Select</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <kbd className="pointer-events-none h-5 select-none items-center gap-1 rounded border border-border bg-background dark:bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground inline-flex">
                      ESC
                    </kbd>
                    <span className="text-foreground dark:text-foreground">Close</span>
                  </div>
                </div>
                <div className="text-muted-foreground dark:text-muted-foreground">
                  {filteredCommands.length} commands
                </div>
              </div>
            </div>
        )}
      </div>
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
        {Icon && <Icon className="h-4 w-4 text-muted-foreground dark:text-muted-foreground flex-shrink-0" />}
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
            <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:text-muted-foreground flex-shrink-0">
              {command.shortcut}
            </kbd>
        )}
        {isSelected && <ChevronRight className="h-4 w-4 text-muted-foreground dark:text-muted-foreground flex-shrink-0" />}
      </button>
  );
}