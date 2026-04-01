"use client";

import { useCallback, useEffect, useState } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { QuadrantId, TodoistTask } from "@/lib/types";
import { useTasks } from "@/hooks/useTasks";
import { ProjectTiles } from "./ProjectTiles";
import { Quadrant } from "./Quadrant";
import { RemoveDueModal } from "./RemoveDueModal";
import { TaskDetailsModal } from "./TaskDetailsModal";

function isNotUrgent(quadrant: QuadrantId): boolean {
  return quadrant === "q2" || quadrant === "q4";
}

interface PendingMove {
  task: TodoistTask;
  sourceQuadrant: QuadrantId;
  targetQuadrant: QuadrantId;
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
    reorderInQuadrant,
    completeTask,
    updateTaskDue,
  } = useTasks(selectedProjectId);
  const [labelsEnsured, setLabelsEnsured] = useState(false);
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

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

      const sourceQuadrant = source.droppableId as QuadrantId;
      const targetQuadrant = destination.droppableId as QuadrantId;

      if (sourceQuadrant === targetQuadrant) {
        if (source.index !== destination.index) {
          reorderInQuadrant(sourceQuadrant, source.index, destination.index);
        }
        return;
      }

      const task = tasks[sourceQuadrant].find((t) => t.id === draggableId);
      if (!task) return;

      // If task has due date and moving to not-urgent, show modal
      if (task.due && isNotUrgent(targetQuadrant)) {
        setPendingMove({
          task,
          sourceQuadrant,
          targetQuadrant,
          destIndex: destination.index,
        });
        return;
      }

      moveTask(task, sourceQuadrant, targetQuadrant, destination.index, false);
    },
    [tasks, moveTask, reorderInQuadrant]
  );

  const handleRemoveDue = useCallback(() => {
    if (!pendingMove) return;
    const { task, sourceQuadrant, targetQuadrant, destIndex } = pendingMove;
    moveTask(task, sourceQuadrant, targetQuadrant, destIndex, true);
    setPendingMove(null);
  }, [pendingMove, moveTask]);

  const handleKeepDue = useCallback(() => {
    if (!pendingMove) return;
    const { task, sourceQuadrant, targetQuadrant, destIndex } = pendingMove;
    moveTask(task, sourceQuadrant, targetQuadrant, destIndex, false);
    setPendingMove(null);
  }, [pendingMove, moveTask]);

  const handleComplete = useCallback(
    (taskId: string) => {
      if (!tasks) return;
      for (const qid of ["q1", "q2", "q3", "q4"] as QuadrantId[]) {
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
      for (const qid of ["q1", "q2", "q3", "q4"] as QuadrantId[]) {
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
      await updateTaskDue(pendingMove.task.id, pendingMove.sourceQuadrant, dueDate);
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
