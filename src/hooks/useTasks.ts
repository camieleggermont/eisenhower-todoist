import useSWR from "swr";
import { GroupedTasks, QuadrantId, TodoistTask } from "@/lib/types";
import { classifyTask, computeLabels } from "@/lib/constants";

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json();
  });

export function useTasks(projectId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<GroupedTasks>(
    projectId ? `/api/tasks?project_id=${projectId}` : null,
    fetcher
  );

  async function moveTask(
    task: TodoistTask,
    sourceQuadrant: QuadrantId,
    targetQuadrant: QuadrantId
  ) {
    if (!data) return;

    // Optimistic update
    const optimisticData: GroupedTasks = {
      q1: [...data.q1],
      q2: [...data.q2],
      q3: [...data.q3],
      q4: [...data.q4],
    };

    // Remove from source
    optimisticData[sourceQuadrant] = optimisticData[sourceQuadrant].filter(
      (t) => t.id !== task.id
    );

    // Update task labels and add to target
    const updatedTask = {
      ...task,
      labels: computeLabels(task.labels, targetQuadrant),
    };
    optimisticData[targetQuadrant] = [
      ...optimisticData[targetQuadrant],
      updatedTask,
    ];

    // Optimistic update
    mutate(optimisticData, false);

    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quadrant: targetQuadrant,
          currentLabels: task.labels,
        }),
      });

      // Revalidate to get the true state
      mutate();
    } catch {
      // Revert on failure
      mutate(data, false);
    }
  }

  return {
    tasks: data,
    isLoading,
    isError: !!error,
    moveTask,
    refresh: () => mutate(),
  };
}
