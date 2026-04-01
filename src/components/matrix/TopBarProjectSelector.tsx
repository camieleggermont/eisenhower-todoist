"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useProjects } from "@/hooks/useProjects";
import { getProjectColor } from "@/lib/project-color";
import {
  loadProjectHomepagePrefs,
  PROJECT_HOMEPAGE_PREFS_EVENT,
  saveProjectHomepagePrefs,
} from "@/lib/project-homepage-storage";

export function TopBarProjectSelector() {
  const { projects, isLoading, isError } = useProjects();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedProjectId = searchParams.get("project") || "";
  const [isOpen, setIsOpen] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [prefs, setPrefs] = useState(loadProjectHomepagePrefs);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const hiddenSet = useMemo(() => new Set(prefs.hidden), [prefs.hidden]);

  const visibleProjects = useMemo(
    () => projects?.filter((project) => !hiddenSet.has(project.id)) ?? [],
    [projects, hiddenSet]
  );

  const hiddenProjects = useMemo(
    () => projects?.filter((project) => hiddenSet.has(project.id)) ?? [],
    [projects, hiddenSet]
  );

  const selectedProject = useMemo(
    () => projects?.find((project) => project.id === selectedProjectId),
    [projects, selectedProjectId]
  );

  useEffect(() => {
    function syncPrefs() {
      setPrefs(loadProjectHomepagePrefs());
    }

    window.addEventListener(PROJECT_HOMEPAGE_PREFS_EVENT, syncPrefs as EventListener);
    window.addEventListener("storage", syncPrefs);

    return () => {
      window.removeEventListener(PROJECT_HOMEPAGE_PREFS_EVENT, syncPrefs as EventListener);
      window.removeEventListener("storage", syncPrefs);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (!containerRef.current) return;
      if (containerRef.current.contains(event.target as Node)) return;
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  function selectProject(projectId: string) {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (projectId) {
      nextParams.set("project", projectId);
    } else {
      nextParams.delete("project");
    }
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
    setIsOpen(false);
  }

  function restoreProject(projectId: string) {
    const nextPrefs = {
      order: prefs.order,
      hidden: prefs.hidden.filter((id) => id !== projectId),
    };
    setPrefs(nextPrefs);
    saveProjectHomepagePrefs(nextPrefs);
  }

  if (isLoading) {
    return (
      <button
        type="button"
        disabled
        className="text-xs px-2.5 py-1.5 rounded-md border border-white/20 text-white/70"
      >
        Loading projects...
      </button>
    );
  }

  if (isError || !projects) {
    return (
      <button
        type="button"
        disabled
        className="text-xs px-2.5 py-1.5 rounded-md border border-red-300/50 text-red-100"
      >
        Projects unavailable
      </button>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-md border border-white/20 bg-white/10 hover:bg-white/15 text-white"
      >
        <span
          className="w-2 h-2 rounded-full"
          style={{
            backgroundColor: selectedProject
              ? getProjectColor(selectedProject.color)
              : "#9ca3af",
          }}
        />
        <span className="max-w-[180px] truncate">
          {selectedProject ? `# ${selectedProject.name}` : "Select project"}
        </span>
        <span aria-hidden="true">v</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 z-50 w-72 max-h-96 overflow-y-auto rounded-lg border border-gray-200 dark:border-[#3d3d3d] bg-white dark:bg-[#282828] shadow-xl p-1.5">
          <button
            type="button"
            onClick={() => selectProject("")}
            className="w-full text-left px-2 py-1.5 rounded text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#333]"
          >
            Project tiles overview
          </button>
          <div className="my-1 border-t border-gray-100 dark:border-[#3d3d3d]" />
          {visibleProjects.map((project) => {
            const projectColor = getProjectColor(project.color);
            const isSelected = project.id === selectedProjectId;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => selectProject(project.id)}
                className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${
                  isSelected
                    ? "bg-gray-100 dark:bg-[#333] text-gray-900 dark:text-gray-100"
                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#333]"
                }`}
                style={{
                  backgroundImage: `linear-gradient(0deg, ${projectColor}14, ${projectColor}14)`,
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: projectColor }}
                  />
                  <span className="truncate"># {project.name}</span>
                </div>
              </button>
            );
          })}

          {hiddenProjects.length > 0 && (
            <>
              <div className="my-1 border-t border-gray-100 dark:border-[#3d3d3d]" />
              <button
                type="button"
                onClick={() => setShowHidden((prev) => !prev)}
                className="w-full text-left px-2 py-1.5 rounded text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#333]"
              >
                {showHidden
                  ? "Hide hidden projects"
                  : `Show hidden projects (${hiddenProjects.length})`}
              </button>
              {showHidden && (
                <div className="mt-1 space-y-1">
                  {hiddenProjects.map((project) => {
                    const projectColor = getProjectColor(project.color);
                    const isSelected = project.id === selectedProjectId;

                    return (
                      <div
                        key={project.id}
                        className={`flex items-center gap-2 rounded px-2 py-1.5 ${
                          isSelected ? "bg-gray-100 dark:bg-[#333]" : ""
                        }`}
                        style={{
                          backgroundImage: `linear-gradient(0deg, ${projectColor}12, ${projectColor}12)`,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => selectProject(project.id)}
                          className="min-w-0 flex-1 text-left text-xs text-gray-700 dark:text-gray-200"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: projectColor }}
                            />
                            <span className="truncate"># {project.name}</span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => restoreProject(project.id)}
                          className="shrink-0 text-[10px] px-2 py-0.5 rounded-full border border-gray-200 dark:border-[#4a4a4a] text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#333]"
                        >
                          Restore
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
