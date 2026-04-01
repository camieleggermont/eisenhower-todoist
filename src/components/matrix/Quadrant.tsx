"use client";

import { Droppable } from "@hello-pangea/dnd";
import { TodoistTask, QuadrantId } from "@/lib/types";
import { QUADRANTS } from "@/lib/constants";
import { TaskCard } from "./TaskCard";

interface QuadrantProps {
  quadrantId: QuadrantId;
  tasks: TodoistTask[];
  onComplete: (taskId: string) => void;
  onViewDetails: (task: TodoistTask) => void;
  onUpdateDue: (taskId: string, dueDate: string | null) => void | Promise<void>;
}

const quadrantStyles: Record<QuadrantId, {
  accent: string;
  countBg: string;
  countText: string;
}> = {
  q1: { accent: "text-red-600 dark:text-red-400", countBg: "bg-red-100 dark:bg-red-900/30", countText: "text-red-700 dark:text-red-300" },
  q2: { accent: "text-blue-600 dark:text-blue-400", countBg: "bg-blue-100 dark:bg-blue-900/30", countText: "text-blue-700 dark:text-blue-300" },
  q3: { accent: "text-amber-600 dark:text-amber-400", countBg: "bg-amber-100 dark:bg-amber-900/30", countText: "text-amber-700 dark:text-amber-300" },
  q4: { accent: "text-gray-500 dark:text-gray-400", countBg: "bg-gray-100 dark:bg-gray-700/50", countText: "text-gray-600 dark:text-gray-300" },
};

export function Quadrant({
  quadrantId,
  tasks,
  onComplete,
  onViewDetails,
  onUpdateDue,
}: QuadrantProps) {
  const def = QUADRANTS[quadrantId];
  const styles = quadrantStyles[quadrantId];

  return (
    <div className="bg-white dark:bg-[#282828] rounded-xl border border-gray-200 dark:border-[#3d3d3d] flex flex-col min-h-0 overflow-hidden">
      <div className="px-3 py-2.5 flex items-center justify-between shrink-0 border-b border-gray-100 dark:border-[#3d3d3d]">
        <div className="flex items-center gap-2">
          <h3 className={`font-semibold text-[13px] ${styles.accent}`}>{def.title}</h3>
          <span className="text-[11px] text-gray-400 dark:text-gray-500">{def.subtitle}</span>
        </div>
        <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded ${styles.countBg} ${styles.countText}`}>
          {tasks.length}
        </span>
      </div>

      <Droppable droppableId={quadrantId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              flex-1 px-1 py-1 overflow-y-auto min-h-0
              ${snapshot.isDraggingOver ? "bg-gray-50 dark:bg-[#333]" : ""}
              transition-colors
            `}
          >
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <p className="text-xs text-gray-300 dark:text-gray-600 text-center py-8">
                Drag tasks here
              </p>
            )}
            {tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onComplete={onComplete}
                onViewDetails={onViewDetails}
                onUpdateDue={onUpdateDue}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
