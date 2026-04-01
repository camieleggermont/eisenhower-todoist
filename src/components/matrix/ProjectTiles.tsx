"use client";

import { useState } from "react";
import { useProjects } from "@/hooks/useProjects";
import { getProjectColor } from "@/lib/project-color";
import { GroupedTasks } from "@/lib/types";
import {
  loadProjectHomepagePrefs,
  saveProjectHomepagePrefs,
} from "@/lib/project-homepage-storage";
import useSWR from "swr";

interface ProjectTilesProps {
  onSelect: (projectId: string) => void;
}

interface ProjectTaskStats {
  total: number;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  sidebar: number;
}

const emptyStats: ProjectTaskStats = {
  total: 0,
  q1: 0,
  q2: 0,
  q3: 0,
  q4: 0,
  sidebar: 0,
};

function mergeProjectOrder(projectIds: string[], savedOrder: string[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const id of savedOrder) {
    if (projectIds.includes(id) && !seen.has(id)) {
      ordered.push(id);
      seen.add(id);
    }
  }

  for (const id of projectIds) {
    if (!seen.has(id)) {
      ordered.push(id);
      seen.add(id);
    }
  }

  return ordered;
}

function reorderVisibleProjects(
  fullOrder: string[],
  hiddenIds: Set<string>,
  sourceId: string,
  targetId: string
): string[] {
  const visibleIds = fullOrder.filter((id) => !hiddenIds.has(id));
  const sourceIndex = visibleIds.indexOf(sourceId);
  const targetIndex = visibleIds.indexOf(targetId);

  if (sourceIndex === -1 || targetIndex === -1 || sourceIndex === targetIndex) {
    return fullOrder;
  }

  const reorderedVisible = [...visibleIds];
  const [moved] = reorderedVisible.splice(sourceIndex, 1);
  reorderedVisible.splice(targetIndex, 0, moved);

  let nextVisibleIndex = 0;
  return fullOrder.map((id) => {
    if (hiddenIds.has(id)) {
      return id;
    }
    const nextId = reorderedVisible[nextVisibleIndex];
    nextVisibleIndex += 1;
    return nextId;
  });
}

export function ProjectTiles({ onSelect }: ProjectTilesProps) {
  const { projects, isLoading, isError } = useProjects();
  const [prefs, setPrefs] = useState(loadProjectHomepagePrefs);
  const [showHidden, setShowHidden] = useState(false);
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);
  const { data: taskCounts } = useSWR<Record<string, ProjectTaskStats>>(
    projects ? ["project-task-counts", ...projects.map((project) => project.id)] : null,
    async () => {
      if (!projects) return {};

      const entries = await Promise.all(
        projects.map(async (project) => {
          try {
            const res = await fetch(`/api/tasks?project_id=${project.id}`);
            if (!res.ok) {
              return [project.id, emptyStats] as const;
            }
            const grouped = (await res.json()) as GroupedTasks;
            const stats: ProjectTaskStats = {
              q1: grouped.q1.length,
              q2: grouped.q2.length,
              q3: grouped.q3.length,
              q4: grouped.q4.length,
              sidebar: grouped.sidebar.length,
              total:
                grouped.q1.length +
                grouped.q2.length +
                grouped.q3.length +
                grouped.q4.length +
                grouped.sidebar.length,
            };
            return [project.id, stats] as const;
          } catch {
            return [project.id, emptyStats] as const;
          }
        })
      );

      return Object.fromEntries(entries);
    }
  );

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto w-full space-y-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 rounded-xl border border-gray-200 dark:border-[#3d3d3d] bg-white dark:bg-[#282828] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (isError || !projects) {
    return (
      <div className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-700 dark:text-red-300">
        Failed to load projects.
      </div>
    );
  }

  const allProjectIds = projects.map((project) => project.id);
  const order = mergeProjectOrder(allProjectIds, prefs.order);
  const hiddenSet = new Set(prefs.hidden.filter((id) => allProjectIds.includes(id)));
  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const orderedProjects = order
    .map((id) => projectMap.get(id))
    .filter((project): project is NonNullable<typeof project> => !!project);
  const visibleProjects = orderedProjects.filter((project) => !hiddenSet.has(project.id));
  const hiddenProjects = orderedProjects.filter((project) => hiddenSet.has(project.id));

  function updatePrefs(nextPrefs: { order: string[]; hidden: string[] }) {
    setPrefs(nextPrefs);
    saveProjectHomepagePrefs(nextPrefs);
  }

  function hideProject(projectId: string) {
    if (hiddenSet.has(projectId)) {
      return;
    }

    updatePrefs({
      order,
      hidden: [...hiddenSet, projectId],
    });
  }

  function restoreProject(projectId: string) {
    updatePrefs({
      order,
      hidden: prefs.hidden.filter((id) => id !== projectId),
    });
  }

  function handleDrop(targetProjectId: string) {
    if (!draggedProjectId || draggedProjectId === targetProjectId) {
      setDraggedProjectId(null);
      return;
    }

    const nextOrder = reorderVisibleProjects(order, hiddenSet, draggedProjectId, targetProjectId);
    updatePrefs({
      order: nextOrder,
      hidden: [...hiddenSet],
    });
    setDraggedProjectId(null);
  }

  return (
    <div className="max-w-3xl mx-auto w-full space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">
            Select a Project
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Drag to reorder. Hide projects that do not belong on the matrix homepage.
          </p>
        </div>
        {hiddenProjects.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHidden((prev) => !prev)}
            className="shrink-0 text-xs px-3 py-1.5 rounded-md border border-gray-200 dark:border-[#3d3d3d] bg-white dark:bg-[#282828] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#333]"
          >
            {showHidden ? "Hide hidden projects" : `Show hidden projects (${hiddenProjects.length})`}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {visibleProjects.map((project) => {
          const projectColor = getProjectColor(project.color);

          return (
            <div
              key={project.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelect(project.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(project.id);
                }
              }}
              draggable
              onDragStart={() => setDraggedProjectId(project.id)}
              onDragEnd={() => setDraggedProjectId(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleDrop(project.id)}
              className="text-left rounded-xl border border-gray-200/80 dark:border-[#3d3d3d] bg-white dark:bg-[#282828] p-4 hover:border-[#db4c3f]/50 hover:shadow-sm transition-all"
              style={{
                backgroundImage: `linear-gradient(0deg, ${projectColor}14, ${projectColor}14)`,
              }}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: projectColor }}
                  />
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                    # {project.name}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {project.is_favorite && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 font-medium">
                      Favorite
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      hideProject(project.id);
                    }}
                    className="text-[10px] px-2 py-0.5 rounded-full border border-gray-200 dark:border-[#4a4a4a] text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#333]"
                    title="Hide from homepage"
                  >
                    Hide
                  </button>
                  <span
                    className="text-gray-400 dark:text-gray-500 cursor-grab select-none"
                    title="Drag to reorder"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <svg width="10" height="14" viewBox="0 0 8 12" fill="currentColor">
                      <circle cx="2" cy="2" r="1" />
                      <circle cx="6" cy="2" r="1" />
                      <circle cx="2" cy="6" r="1" />
                      <circle cx="6" cy="6" r="1" />
                      <circle cx="2" cy="10" r="1" />
                      <circle cx="6" cy="10" r="1" />
                    </svg>
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-600 dark:text-gray-300">
                {taskCounts?.[project.id] ? (
                  <div className="space-y-1">
                    <p>{taskCounts[project.id].total} tasks</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Do First: {taskCounts[project.id].q1} | Schedule: {taskCounts[project.id].q2} | Delegate: {taskCounts[project.id].q3} | Eliminate: {taskCounts[project.id].q4}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Not in Matrix: {taskCounts[project.id].sidebar}
                    </p>
                  </div>
                ) : (
                  "Counting tasks..."
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showHidden && hiddenProjects.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-[#3d3d3d]">
          <div>
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              Hidden Projects
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              These stay off the homepage until you restore them.
            </p>
          </div>

          <div className="space-y-3">
            {hiddenProjects.map((project) => {
              const projectColor = getProjectColor(project.color);

              return (
                <div
                  key={project.id}
                  className="rounded-xl border border-dashed border-gray-200 dark:border-[#3d3d3d] bg-white/70 dark:bg-[#282828]/70 p-4"
                  style={{
                    backgroundImage: `linear-gradient(0deg, ${projectColor}10, ${projectColor}10)`,
                  }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: projectColor }}
                      />
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                        # {project.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreProject(project.id)}
                      className="text-[10px] px-2 py-0.5 rounded-full border border-gray-200 dark:border-[#4a4a4a] text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#333]"
                    >
                      Restore
                    </button>
                  </div>

                  <div className="text-xs text-gray-600 dark:text-gray-300">
                    {taskCounts?.[project.id] ? (
                      <div className="space-y-1">
                        <p>{taskCounts[project.id].total} tasks</p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Do First: {taskCounts[project.id].q1} | Schedule: {taskCounts[project.id].q2} | Delegate: {taskCounts[project.id].q3} | Eliminate: {taskCounts[project.id].q4}
                        </p>
                      </div>
                    ) : (
                      "Counting tasks..."
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
