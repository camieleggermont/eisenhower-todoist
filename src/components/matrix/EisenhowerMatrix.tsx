"use client";

import { useCallback, useEffect, useState } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { QuadrantId, TodoistTask } from "@/lib/types";
import { useTasks } from "@/hooks/useTasks";
import { ProjectSelector } from "./ProjectSelector";
import { Quadrant } from "./Quadrant";

export function EisenhowerMatrix() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const { tasks, isLoading, isError, moveTask } = useTasks(selectedProjectId);
  const [labelsEnsured, setLabelsEnsured] = useState(false);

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
      if (!destination || source.droppableId === destination.droppableId) return;
      if (!tasks) return;

      const sourceQuadrant = source.droppableId as QuadrantId;
      const targetQuadrant = destination.droppableId as QuadrantId;
      const task = tasks[sourceQuadrant].find((t) => t.id === draggableId);

      if (task) {
        moveTask(task, sourceQuadrant, targetQuadrant);
      }
    },
    [tasks, moveTask]
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 mb-6">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
            <Quadrant quadrantId="q1" tasks={tasks.q1} />
            <Quadrant quadrantId="q2" tasks={tasks.q2} />
            <Quadrant quadrantId="q3" tasks={tasks.q3} />
            <Quadrant quadrantId="q4" tasks={tasks.q4} />
          </div>
        </DragDropContext>
      )}
    </div>
  );
}
