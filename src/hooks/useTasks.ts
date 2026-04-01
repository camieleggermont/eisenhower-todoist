import useSWR from "swr";
import { GroupedTasks, QuadrantId, TodoistTask } from "@/lib/types";
import { computeLabels } from "@/lib/constants";
import { loadOrder, saveOrder } from "@/lib/order-storage";

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json();
  });

function applyStoredOrder(data: GroupedTasks, projectId: string): GroupedTasks {
  const stored = loadOrder(projectId);
  if (!stored) return data;

  const result: GroupedTasks = { q1: [], q2: [], q3: [], q4: [] };

  for (const qid of ["q1", "q2", "q3", "q4"] as QuadrantId[]) {
    const storedIds = stored[qid] || [];
    const taskMap = new Map(data[qid].map((t) => [t.id, t]));

    // Add tasks in stored order first
    for (const id of storedIds) {
      const task = taskMap.get(id);
      if (task) {
        result[qid].push(task);
        taskMap.delete(id);
      }
    }
    // Append any new tasks not in stored order
    for (const task of taskMap.values()) {
      result[qid].push(task);
    }
  }

  return result;
}

function persistOrder(data: GroupedTasks, projectId: string) {
  saveOrder(projectId, {
    q1: data.q1.map((t) => t.id),
    q2: data.q2.map((t) => t.id),
    q3: data.q3.map((t) => t.id),
    q4: data.q4.map((t) => t.id),
  });
}

export function useTasks(projectId: string | null) {
  const { data: rawData, error, isLoading, mutate } = useSWR<GroupedTasks>(
    projectId ? `/api/tasks?project_id=${projectId}` : null,
    (url: string) =>
      fetcher(url).then((data: GroupedTasks) =>
        projectId ? applyStoredOrder(data, projectId) : data
      )
  );

  function reorderInQuadrant(
    quadrant: QuadrantId,
    sourceIndex: number,
    destIndex: number
  ) {
    if (!rawData || !projectId) return;

    const optimisticData: GroupedTasks = {
      q1: [...rawData.q1],
      q2: [...rawData.q2],
      q3: [...rawData.q3],
      q4: [...rawData.q4],
    };

    const list = optimisticData[quadrant];
    const [moved] = list.splice(sourceIndex, 1);
    list.splice(destIndex, 0, moved);

    persistOrder(optimisticData, projectId);
    mutate(optimisticData, { revalidate: false });
  }

  async function moveTask(
    task: TodoistTask,
    sourceQuadrant: QuadrantId,
    targetQuadrant: QuadrantId,
    destIndex: number,
    removeDue?: boolean
  ) {
    if (!rawData || !projectId) return;

    const optimisticData: GroupedTasks = {
      q1: [...rawData.q1],
      q2: [...rawData.q2],
      q3: [...rawData.q3],
      q4: [...rawData.q4],
    };

    optimisticData[sourceQuadrant] = optimisticData[sourceQuadrant].filter(
      (t) => t.id !== task.id
    );

    const updatedTask = {
      ...task,
      labels: computeLabels(task.labels, targetQuadrant),
      ...(removeDue ? { due: undefined } : {}),
    };
    optimisticData[targetQuadrant].splice(destIndex, 0, updatedTask);

    persistOrder(optimisticData, projectId);
    mutate(optimisticData, { revalidate: false });

    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quadrant: targetQuadrant,
          currentLabels: task.labels,
          removeDue: !!removeDue,
        }),
      });
    } catch {
      mutate(rawData, { revalidate: false });
    }
  }

  async function completeTask(taskId: string, quadrant: QuadrantId) {
    if (!rawData || !projectId) return;

    const optimisticData: GroupedTasks = {
      q1: [...rawData.q1],
      q2: [...rawData.q2],
      q3: [...rawData.q3],
      q4: [...rawData.q4],
    };
    optimisticData[quadrant] = optimisticData[quadrant].filter(
      (t) => t.id !== taskId
    );

    persistOrder(optimisticData, projectId);
    mutate(optimisticData, { revalidate: false });

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });
    } catch {
      mutate(rawData, { revalidate: false });
    }
  }

  async function updateTaskDue(
    taskId: string,
    quadrant: QuadrantId,
    dueDate: string | null
  ) {
    if (!rawData || !projectId) return;

    const targetTask = rawData[quadrant].find((t) => t.id === taskId);
    if (!targetTask) return;

    const optimisticData: GroupedTasks = {
      q1: [...rawData.q1],
      q2: [...rawData.q2],
      q3: [...rawData.q3],
      q4: [...rawData.q4],
    };

    optimisticData[quadrant] = optimisticData[quadrant].map((task) =>
      task.id === taskId
        ? {
            ...task,
            due: dueDate
              ? {
                  date: dueDate,
                  is_recurring: false,
                  string: dueDate,
                }
              : undefined,
          }
        : task
    );

    persistOrder(optimisticData, projectId);
    mutate(optimisticData, { revalidate: false });

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          dueDate
            ? { action: "set_due", dueString: dueDate }
            : { action: "remove_due" }
        ),
      });

      if (!response.ok) {
        throw new Error("Failed to update due date");
      }

      const updatedTask = (await response.json()) as TodoistTask;
      const confirmedData: GroupedTasks = {
        q1: [...optimisticData.q1],
        q2: [...optimisticData.q2],
        q3: [...optimisticData.q3],
        q4: [...optimisticData.q4],
      };
      confirmedData[quadrant] = confirmedData[quadrant].map((task) =>
        task.id === taskId ? updatedTask : task
      );

      persistOrder(confirmedData, projectId);
      mutate(confirmedData, { revalidate: false });
    } catch {
      mutate(rawData, { revalidate: false });
    }
  }

  return {
    tasks: rawData,
    isLoading,
    isError: !!error,
    moveTask,
    reorderInQuadrant,
    completeTask,
    updateTaskDue,
    refresh: () => mutate(),
  };
}
