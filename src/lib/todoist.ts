import { TodoistTask, TodoistProject, TodoistLabel, GroupedTasks, MatrixZoneId } from "./types";
import { classifyTask, computeLabels, LABEL_URGENT, LABEL_IMPORTANT, LABEL_IN_MATRIX } from "./constants";

const API_BASE = "https://api.todoist.com/api/v1";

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

interface PaginatedResponse<T> {
  results: T[];
  next_cursor: string | null;
}

async function todoistFetchAll<T>(path: string, token: string): Promise<T[]> {
  const data = await todoistFetch<PaginatedResponse<T>>(path, token);
  return data.results;
}

export async function getProjects(token: string): Promise<TodoistProject[]> {
  return todoistFetchAll<TodoistProject>("/projects", token);
}

export async function getTasks(token: string, projectId: string): Promise<TodoistTask[]> {
  return todoistFetchAll<TodoistTask>(`/tasks?project_id=${projectId}`, token);
}

function sortTasks(tasks: TodoistTask[]): TodoistTask[] {
  return tasks.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    if (a.due && !b.due) return -1;
    if (!a.due && b.due) return 1;
    if (a.due && b.due) return a.due.date.localeCompare(b.due.date);
    return a.child_order - b.child_order;
  });
}

export async function getGroupedTasks(token: string, projectId: string): Promise<GroupedTasks> {
  const tasks = await getTasks(token, projectId);
  const grouped: GroupedTasks = { q1: [], q2: [], q3: [], q4: [], sidebar: [] };

  for (const task of tasks) {
    const quadrant = classifyTask(task.labels);
    if (quadrant) {
      grouped[quadrant].push(task);
    } else {
      grouped.sidebar.push(task);
    }
  }

  // Sort each quadrant: priority first, then due date, then Todoist order
  sortTasks(grouped.q1);
  sortTasks(grouped.q2);
  sortTasks(grouped.q3);
  sortTasks(grouped.q4);
  sortTasks(grouped.sidebar);

  return grouped;
}

export async function updateTaskLabels(
  token: string,
  taskId: string,
  targetZone: MatrixZoneId,
  currentLabels: string[]
): Promise<TodoistTask> {
  const newLabels = computeLabels(currentLabels, targetZone);
  return todoistFetch<TodoistTask>(`/tasks/${taskId}`, token, {
    method: "POST",
    body: JSON.stringify({ labels: newLabels }),
  });
}

export async function completeTask(token: string, taskId: string): Promise<void> {
  await todoistFetch<void>(`/tasks/${taskId}/close`, token, {
    method: "POST",
  });
}

export async function updateTask(
  token: string,
  taskId: string,
  updates: Record<string, unknown>
): Promise<TodoistTask> {
  return todoistFetch<TodoistTask>(`/tasks/${taskId}`, token, {
    method: "POST",
    body: JSON.stringify(updates),
  });
}

export async function getLabels(token: string): Promise<TodoistLabel[]> {
  return todoistFetchAll<TodoistLabel>("/labels", token);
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

  if (!labelNames.includes(LABEL_URGENT)) {
    await createLabel(token, LABEL_URGENT);
  }
  if (!labelNames.includes(LABEL_IMPORTANT)) {
    await createLabel(token, LABEL_IMPORTANT);
  }
  if (!labelNames.includes(LABEL_IN_MATRIX)) {
    await createLabel(token, LABEL_IN_MATRIX);
  }
}
