"use client";

import { DueDateInlineEditor } from "./DueDateInlineEditor";

interface RemoveDueModalProps {
  taskName: string;
  dueDate?: string;
  dueString: string;
  onRemove: () => void;
  onKeep: () => void;
  onUpdateDue: (dueDate: string | null) => void | Promise<void>;
}

export function RemoveDueModal({
  taskName,
  dueDate,
  dueString,
  onRemove,
  onKeep,
  onUpdateDue,
}: RemoveDueModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 overflow-visible">
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 text-sm mb-3">
            Remove due date?
          </h3>
          <p className="text-[13px] text-gray-700 mb-1 line-clamp-2">
            {taskName}
          </p>
          <p className="text-[13px] text-gray-500 mb-1.5">
            Due date while moving to a not-urgent quadrant:
          </p>
          <DueDateInlineEditor
            dueDate={dueDate}
            dueLabel={dueString}
            onChangeDue={onUpdateDue}
          />
        </div>
        <div className="flex border-t border-gray-100">
          <button
            onClick={onKeep}
            className="flex-1 px-4 py-2.5 text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Keep date
          </button>
          <button
            onClick={onRemove}
            className="flex-1 px-4 py-2.5 text-[13px] font-medium text-[#db4c3f] hover:bg-red-50 transition-colors border-l border-gray-100"
          >
            Remove date
          </button>
        </div>
      </div>
    </div>
  );
}
