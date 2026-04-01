import { TodoistTask, TodoistProject, TodoistLabel, GroupedTasks, QuadrantId } from "./types";
import { classifyTask, computeLabels } from "./constants";

const API_BASE = "https://api.todoist.com/rest/v2";

async function todoistFetch<T>(path: string, token: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Todoist API error ${res.status}: ${text}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export async function getProjects(token: string): Promise<TodoistProject[]> {
  return todoistFetch<TodoistProject[]>("/projects", token);
}

export async function getTasks(token: string, projectId: string): Promise<TodoistTask[]> {
  return todoistFetch<TodoistTask[]>(`/tasks?project_id=${projectId}`, token);
}

export async function getGroupedTasks(token: string, projectId: string): Promise<GroupedTasks> {
  const tasks = await getTasks(token, projectId);
  const grouped: GroupedTasks = { q1: [], q2: [], q3: [], q4: [] };

  for (const task of tasks) {
    const quadrant = classifyTask(task.labels);
    grouped[quadrant].push(task);
  }

  return grouped;
}

export async function updateTaskLabels(
  token: string,
  taskId: string,
  targetQuadrant: QuadrantId,
  currentLabels: string[]
): Promise<TodoistTask> {
  const newLabels = computeLabels(currentLabels, targetQuadrant);
  return todoistFetch<TodoistTask>(`/tasks/${taskId}`, token, {
    method: "POST",
    body: JSON.stringify({ labels: newLabels }),
  });
}

export async function getLabels(token: string): Promise<TodoistLabel[]> {
  return todoistFetch<TodoistLabel[]>("/labels", token);
}

export async function createLabel(token: string, name: string): Promise<TodoistLabel> {
  return todoistFetch<TodoistLabel>("/labels", token, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function ensureMatrixLabels(token: string): Promise<void> {
  const labels = await getLabels(token);
  const labelNames = labels.map((l) => l.name);

  if (!labelNames.includes("urgent")) {
    await createLabel(token, "urgent");
  }
  if (!labelNames.includes("important")) {
    await createLabel(token, "important");
  }
}
