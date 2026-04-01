"use client";

import { useCallback, useEffect, useState } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MatrixZoneId, QuadrantId, TodoistTask } from "@/lib/types";
import { useTasks } from "@/hooks/useTasks";
import { ProjectTiles } from "./ProjectTiles";
import { Quadrant } from "./Quadrant";
import { RemoveDueModal } from "./RemoveDueModal";
import { TaskDetailsModal } from "./TaskDetailsModal";
import { TaskSidebar } from "./TaskSidebar";

interface PendingMove {
  task: TodoistTask;
  sourceZone: MatrixZoneId;
  targetZone: MatrixZoneId;
  destIndex: number;
}

export function EisenhowerMatrix() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedProjectId = searchParams.get("project");
  const {
    tasks,
    isLoading,
    isError,
    moveTask,
    reorderInZone,
    completeTask,
    updateTaskDue,
  } = useTasks(selectedProjectId);
  const [labelsEnsured, setLabelsEnsured] = useState(false);
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const handleProjectSelect = useCallback(
    (projectId: string) => {
      const nextProjectId = projectId || null;

      const nextParams = new URLSearchParams(searchParams.toString());
      if (nextProjectId) {
        nextParams.set("project", nextProjectId);
      } else {
        nextParams.delete("project");
      }

      const query = nextParams.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    if (!labelsEnsured) {
      fetch("/api/labels", { method: "POST" })
        .then(() => setLabelsEnsured(true))
        .catch(() => {});
    }
  }, [labelsEnsured]);

  const handleDragEnd = useCallback(
    (result: DropResult) => {
      const { source, destination, draggableId } = result;
      if (!destination) return;
      if (!tasks) return;

      const sourceZone = source.droppableId as MatrixZoneId;
      const targetZone = destination.droppableId as MatrixZoneId;

      if (sourceZone === targetZone) {
        if (source.index !== destination.index) {
          reorderInZone(sourceZone, source.index, destination.index);
        }
        return;
      }

      const task = tasks[sourceZone].find((t) => t.id === draggableId);
      if (!task) return;

      // If task has due date and moving to not-urgent, show modal
      if (task.due && (targetZone === "q2" || targetZone === "q4")) {
        setPendingMove({
          task,
          sourceZone,
          targetZone,
          destIndex: destination.index,
        });
        return;
      }

      moveTask(task, sourceZone, targetZone, destination.index, false);
    },
    [tasks, moveTask, reorderInZone]
  );

  const handleRemoveDue = useCallback(() => {
    if (!pendingMove) return;
    const { task, sourceZone, targetZone, destIndex } = pendingMove;
    moveTask(task, sourceZone, targetZone, destIndex, true);
    setPendingMove(null);
  }, [pendingMove, moveTask]);

  const handleKeepDue = useCallback(() => {
    if (!pendingMove) return;
    const { task, sourceZone, targetZone, destIndex } = pendingMove;
    moveTask(task, sourceZone, targetZone, destIndex, false);
    setPendingMove(null);
  }, [pendingMove, moveTask]);

  const handleComplete = useCallback(
    (taskId: string) => {
      if (!tasks) return;
      for (const qid of ["q1", "q2", "q3", "q4", "sidebar"] as MatrixZoneId[]) {
        if (tasks[qid].some((t) => t.id === taskId)) {
          completeTask(taskId, qid);
          return;
        }
      }
    },
    [tasks, completeTask]
  );

  const handleViewDetails = useCallback((task: TodoistTask) => {
    setSelectedTaskId(task.id);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedTaskId(null);
  }, []);

  const handleUpdateDue = useCallback(
    async (taskId: string, dueDate: string | null) => {
      if (!tasks) return;
      for (const qid of ["q1", "q2", "q3", "q4", "sidebar"] as MatrixZoneId[]) {
        if (tasks[qid].some((t) => t.id === taskId)) {
          await updateTaskDue(taskId, qid, dueDate);
          return;
        }
      }
    },
    [tasks, updateTaskDue]
  );

  const handlePendingMoveUpdateDue = useCallback(
    async (dueDate: string | null) => {
      if (!pendingMove) return;
      await updateTaskDue(pendingMove.task.id, pendingMove.sourceZone, dueDate);
      setPendingMove((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          task: {
            ...prev.task,
            due: dueDate
              ? {
                  date: dueDate,
                  is_recurring: false,
                  string: dueDate,
                }
              : undefined,
          },
        };
      });
    },
    [pendingMove, updateTaskDue]
  );

  const selectedTask = selectedTaskId && tasks
    ? (["q1", "q2", "q3", "q4"] as QuadrantId[])
        .flatMap((qid) => tasks[qid])
      .concat(tasks.sidebar)
        .find((task) => task.id === selectedTaskId) || null
    : null;

  return (
    <div className="flex flex-col h-full">
      {selectedProjectId && isLoading && (
        <div className="mb-3">
          <span className="text-sm text-gray-500">Loading tasks...</span>
        </div>
      )}

      {selectedProjectId && isError && (
        <div className="mb-3">
          <span className="text-sm text-red-500">Failed to load tasks</span>
        </div>
      )}

      {!selectedProjectId && (
        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          <ProjectTiles onSelect={handleProjectSelect} />
        </div>
      )}

      {selectedProjectId && tasks && (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="relative flex gap-3 flex-1 min-h-0">
            <div className="grid grid-cols-2 grid-rows-2 gap-3 flex-1 min-h-0">
              <Quadrant
                quadrantId="q1"
                tasks={tasks.q1}
                onComplete={handleComplete}
                onViewDetails={handleViewDetails}
                onUpdateDue={handleUpdateDue}
              />
              <Quadrant
                quadrantId="q2"
                tasks={tasks.q2}
                onComplete={handleComplete}
                onViewDetails={handleViewDetails}
                onUpdateDue={handleUpdateDue}
              />
              <Quadrant
                quadrantId="q3"
                tasks={tasks.q3}
                onComplete={handleComplete}
                onViewDetails={handleViewDetails}
                onUpdateDue={handleUpdateDue}
              />
              <Quadrant
                quadrantId="q4"
                tasks={tasks.q4}
                onComplete={handleComplete}
                onViewDetails={handleViewDetails}
                onUpdateDue={handleUpdateDue}
              />
            </div>
            {isSidebarVisible ? (
              <TaskSidebar
                tasks={tasks.sidebar}
                onComplete={handleComplete}
                onViewDetails={handleViewDetails}
                onUpdateDue={handleUpdateDue}
                onHide={() => setIsSidebarVisible(false)}
              />
            ) : (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10">
                <button
                  type="button"
                  onClick={() => setIsSidebarVisible(true)}
                  className="group flex h-44 w-11 flex-col items-center justify-between rounded-l-xl border border-r-0 border-gray-200 dark:border-[#3d3d3d] bg-white/95 dark:bg-[#282828]/95 py-3 text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-[#333]"
                  title="Show backlog"
                >
                  <span className="text-sm font-semibold tracking-tight">&lt;&lt;</span>
                  <span
                    className="text-[10px] uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400"
                    style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
                  >
                    Backlog
                  </span>
                  <span className="inline-flex items-center justify-center min-w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800/70 text-[10px] font-medium text-slate-700 dark:text-slate-300 px-1">
                    {tasks.sidebar.length}
                  </span>
                </button>
              </div>
            )}
          </div>
        </DragDropContext>
      )}

      {pendingMove && (
        <RemoveDueModal
          taskName={pendingMove.task.content}
          dueDate={pendingMove.task.due?.date}
          dueString={pendingMove.task.due?.string || "No due date"}
          onRemove={handleRemoveDue}
          onKeep={handleKeepDue}
          onUpdateDue={handlePendingMoveUpdateDue}
        />
      )}

      {selectedTask && (
        <TaskDetailsModal
          task={selectedTask}
          onClose={handleCloseDetails}
          onUpdateDue={handleUpdateDue}
        />
      )}
    </div>
  );
}
