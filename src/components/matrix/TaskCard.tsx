"use client";

import { Draggable } from "@hello-pangea/dnd";
import { TodoistTask } from "@/lib/types";
import { LABEL_IN_MATRIX, LABEL_URGENT, LABEL_IMPORTANT } from "@/lib/constants";
import { DueDateInlineEditor } from "./DueDateInlineEditor";

interface TaskCardProps {
  task: TodoistTask;
  index: number;
  onComplete: (taskId: string) => void;
  onViewDetails: (task: TodoistTask) => void;
  onUpdateDue: (taskId: string, dueDate: string | null) => void | Promise<void>;
}

const priorityCircle: Record<number, string> = {
  4: "border-red-500 text-red-500 hover:bg-red-500/10",
  3: "border-orange-400 text-orange-400 hover:bg-orange-400/10",
  2: "border-blue-400 text-blue-400 hover:bg-blue-400/10",
  1: "border-gray-300 dark:border-gray-600 text-gray-300 dark:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700",
};

export function TaskCard({
  task,
  index,
  onComplete,
  onViewDetails,
  onUpdateDue,
}: TaskCardProps) {
  const otherLabels = task.labels.filter(
    (l) => l !== LABEL_URGENT && l !== LABEL_IMPORTANT && l !== LABEL_IN_MATRIX
  );

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          onClick={() => onViewDetails(task)}
          className={`
            group flex items-start gap-2 px-2 py-1.5 rounded-lg
            ${snapshot.isDragging
              ? "bg-white dark:bg-[#333] shadow-lg ring-1 ring-gray-200 dark:ring-gray-700"
              : "hover:bg-gray-50 dark:hover:bg-[#333]"}
            transition-all
          `}
        >
          <div
            {...provided.dragHandleProps}
            className="opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing text-gray-300 dark:text-gray-600 shrink-0 pt-1 transition-opacity"
          >
            <svg width="8" height="12" viewBox="0 0 8 12" fill="currentColor">
              <circle cx="2" cy="2" r="1" />
              <circle cx="6" cy="2" r="1" />
              <circle cx="2" cy="6" r="1" />
              <circle cx="6" cy="6" r="1" />
              <circle cx="2" cy="10" r="1" />
              <circle cx="6" cy="10" r="1" />
            </svg>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onComplete(task.id);
            }}
            className={`shrink-0 mt-0.5 w-[18px] h-[18px] rounded-full border-2 transition-colors ${priorityCircle[task.priority] || priorityCircle[1]}`}
            title="Complete task"
          >
            <svg
              className="w-full h-full opacity-0 hover:opacity-100 transition-opacity p-[2px]"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M2 6l3 3 5-5" />
            </svg>
          </button>
          <div className="flex-1 min-w-0 pt-px">
            <div className="flex items-start justify-between gap-1">
              <span className="text-[13px] text-gray-800 dark:text-gray-200 leading-snug">
                {task.content}
              </span>
              <a
                href={`https://app.todoist.com/app/task/${task.id}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="shrink-0 opacity-0 group-hover:opacity-100 text-gray-400 dark:text-gray-500 hover:text-[#e44332] transition-all mt-0.5"
                title="Open in Todoist"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 3H3v10h10v-3M9 2h5v5M14 2L7 9" />
                </svg>
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
              <DueDateInlineEditor
                dueDate={task.due?.date}
                dueLabel={task.due?.string}
                onChangeDue={(dueDate) => onUpdateDue(task.id, dueDate)}
                compact
              />
              {otherLabels.map((label) => (
                <span
                  key={label}
                  className="text-[11px] text-gray-400 dark:text-gray-500"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
