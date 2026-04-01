"use client";

import { Droppable } from "@hello-pangea/dnd";
import { TodoistTask } from "@/lib/types";
import { TaskCard } from "./TaskCard";

interface TaskSidebarProps {
  tasks: TodoistTask[];
  onComplete: (taskId: string) => void;
  onViewDetails: (task: TodoistTask) => void;
  onUpdateDue: (taskId: string, dueDate: string | null) => void | Promise<void>;
  onHide: () => void;
}

export function TaskSidebar({
  tasks,
  onComplete,
  onViewDetails,
  onUpdateDue,
  onHide,
}: TaskSidebarProps) {
  return (
    <div className="w-[320px] shrink-0 bg-white dark:bg-[#282828] rounded-xl border border-gray-200 dark:border-[#3d3d3d] flex flex-col min-h-0 overflow-hidden">
      <div className="px-3 py-2.5 flex items-center justify-between shrink-0 border-b border-gray-100 dark:border-[#3d3d3d]">
        <div>
          <h3 className="font-semibold text-[13px] text-slate-700 dark:text-slate-200">Backlog</h3>
          <p className="text-[11px] text-gray-400 dark:text-gray-500">Tasks parked outside the Eisenhower view</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300">
            {tasks.length}
          </span>
          <button
            type="button"
            onClick={onHide}
            className="text-[11px] px-2 py-1 rounded border border-gray-200 dark:border-[#4a4a4a] text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#333]"
            title="Hide backlog"
          >
            Hide
          </button>
        </div>
      </div>

      <Droppable droppableId="sidebar">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 px-1 py-1 overflow-y-auto min-h-0 ${snapshot.isDraggingOver ? "bg-gray-50 dark:bg-[#333]" : ""} transition-colors`}
          >
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <p className="text-xs text-gray-300 dark:text-gray-600 text-center py-8 px-6">
                Drag tasks here to keep them out of the matrix.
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
