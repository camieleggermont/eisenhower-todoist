"use client";

import { TodoistTask } from "@/lib/types";
import { DueDateInlineEditor } from "./DueDateInlineEditor";

interface TaskDetailsModalProps {
  task: TodoistTask;
  onClose: () => void;
  onUpdateDue: (taskId: string, dueDate: string | null) => void | Promise<void>;
}

function priorityLabel(priority: number): string {
  if (priority === 4) return "Priority 1";
  if (priority === 3) return "Priority 2";
  if (priority === 2) return "Priority 3";
  return "Priority 4";
}

export function TaskDetailsModal({
  task,
  onClose,
  onUpdateDue,
}: TaskDetailsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#282828] rounded-xl shadow-xl max-w-lg w-full mx-4 overflow-visible border border-gray-100 dark:border-[#3d3d3d]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-100 dark:border-[#3d3d3d]">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base leading-snug">
              {task.content}
            </h3>
            <button
              onClick={onClose}
              className="shrink-0 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
              aria-label="Close task details"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {task.description && (
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Description</p>
              <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words">
                {task.description}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Priority</p>
              <p className="text-sm text-gray-800 dark:text-gray-200">{priorityLabel(task.priority)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Due</p>
              <DueDateInlineEditor
                dueDate={task.due?.date}
                dueLabel={task.due?.string}
                onChangeDue={(dueDate) => onUpdateDue(task.id, dueDate)}
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Labels</p>
            {task.labels.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {task.labels.map((label) => (
                  <span
                    key={label}
                    className="px-2 py-0.5 rounded bg-gray-100 dark:bg-[#333] text-xs text-gray-700 dark:text-gray-200"
                  >
                    {label}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-800 dark:text-gray-200">No labels</p>
            )}
          </div>

          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Task ID</p>
            <p className="text-sm text-gray-700 dark:text-gray-200 break-all">{task.id}</p>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-gray-100 dark:border-[#3d3d3d] flex justify-end">
          <a
            href={`https://app.todoist.com/app/task/${task.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-white bg-[#db4c3f] hover:bg-[#c74235] transition-colors"
          >
            Open in Todoist
          </a>
        </div>
      </div>
    </div>
  );
}
