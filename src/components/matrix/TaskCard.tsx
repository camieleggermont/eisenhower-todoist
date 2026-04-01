"use client";

import { Draggable } from "@hello-pangea/dnd";
import { TodoistTask } from "@/lib/types";

interface TaskCardProps {
  task: TodoistTask;
  index: number;
}

const priorityColors: Record<number, string> = {
  4: "border-l-red-500",
  3: "border-l-orange-400",
  2: "border-l-blue-400",
  1: "border-l-gray-300",
};

export function TaskCard({ task, index }: TaskCardProps) {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`
            bg-white rounded-lg shadow-sm border border-gray-200 border-l-4 p-3 mb-2
            ${priorityColors[task.priority] || "border-l-gray-300"}
            ${snapshot.isDragging ? "shadow-lg ring-2 ring-blue-300 rotate-2" : ""}
            hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing
          `}
        >
          <p className="text-sm font-medium text-gray-900 leading-snug">
            {task.content}
          </p>
          {task.due && (
            <p className="text-xs text-gray-500 mt-1">
              {task.due.string}
            </p>
          )}
          {task.labels.filter((l) => l !== "urgent" && l !== "important").length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {task.labels
                .filter((l) => l !== "urgent" && l !== "important")
                .map((label) => (
                  <span
                    key={label}
                    className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded"
                  >
                    {label}
                  </span>
                ))}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}
