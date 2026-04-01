"use client";

import { Droppable } from "@hello-pangea/dnd";
import { TodoistTask, QuadrantId } from "@/lib/types";
import { QUADRANTS } from "@/lib/constants";
import { TaskCard } from "./TaskCard";

interface QuadrantProps {
  quadrantId: QuadrantId;
  tasks: TodoistTask[];
}

const quadrantStyles: Record<QuadrantId, { bg: string; border: string; headerBg: string; badge: string }> = {
  q1: {
    bg: "bg-red-50/50",
    border: "border-red-200",
    headerBg: "bg-red-100",
    badge: "bg-red-500 text-white",
  },
  q2: {
    bg: "bg-blue-50/50",
    border: "border-blue-200",
    headerBg: "bg-blue-100",
    badge: "bg-blue-500 text-white",
  },
  q3: {
    bg: "bg-amber-50/50",
    border: "border-amber-200",
    headerBg: "bg-amber-100",
    badge: "bg-amber-500 text-white",
  },
  q4: {
    bg: "bg-gray-50/50",
    border: "border-gray-200",
    headerBg: "bg-gray-100",
    badge: "bg-gray-500 text-white",
  },
};

export function Quadrant({ quadrantId, tasks }: QuadrantProps) {
  const def = QUADRANTS[quadrantId];
  const styles = quadrantStyles[quadrantId];

  return (
    <div className={`rounded-xl border ${styles.border} ${styles.bg} flex flex-col min-h-[200px]`}>
      <div className={`${styles.headerBg} px-4 py-3 rounded-t-xl flex items-center justify-between`}>
        <div>
          <h3 className="font-semibold text-gray-900">{def.title}</h3>
          <p className="text-xs text-gray-600">{def.subtitle}</p>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${styles.badge}`}>
          {tasks.length}
        </span>
      </div>

      <Droppable droppableId={quadrantId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              flex-1 p-3 overflow-y-auto
              ${snapshot.isDraggingOver ? "bg-blue-50/50" : ""}
              transition-colors
            `}
          >
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <p className="text-sm text-gray-400 text-center py-8">
                Drag tasks here
              </p>
            )}
            {tasks.map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
