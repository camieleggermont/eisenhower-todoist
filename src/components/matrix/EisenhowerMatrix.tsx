"use client";

import { useCallback, useEffect, useState } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { QuadrantId, TodoistTask } from "@/lib/types";
import { useTasks } from "@/hooks/useTasks";
import { ProjectSelector } from "./ProjectSelector";
import { Quadrant } from "./Quadrant";
import { RemoveDueModal } from "./RemoveDueModal";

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
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const { tasks, isLoading, isError, moveTask, reorderInQuadrant, completeTask } =
    useTasks(selectedProjectId);
  const [labelsEnsured, setLabelsEnsured] = useState(false);
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null);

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

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 mb-3">
        <ProjectSelector
          selectedProjectId={selectedProjectId}
          onSelect={setSelectedProjectId}
        />
        {isLoading && selectedProjectId && (
          <span className="text-sm text-gray-500">Loading tasks...</span>
        )}
        {isError && (
          <span className="text-sm text-red-500">Failed to load tasks</span>
        )}
      </div>

      {!selectedProjectId && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-400 text-lg">
            Select a project to view its tasks in the Eisenhower Matrix
          </p>
        </div>
      )}

      {selectedProjectId && tasks && (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-2 grid-rows-2 gap-3 flex-1 min-h-0">
            <Quadrant quadrantId="q1" tasks={tasks.q1} onComplete={handleComplete} />
            <Quadrant quadrantId="q2" tasks={tasks.q2} onComplete={handleComplete} />
            <Quadrant quadrantId="q3" tasks={tasks.q3} onComplete={handleComplete} />
            <Quadrant quadrantId="q4" tasks={tasks.q4} onComplete={handleComplete} />
          </div>
        </DragDropContext>
      )}

      {pendingMove && (
        <RemoveDueModal
          taskName={pendingMove.task.content}
          dueString={pendingMove.task.due!.string}
          onRemove={handleRemoveDue}
          onKeep={handleKeepDue}
        />
      )}
    </div>
  );
}
