export interface TodoistTask {
  id: string;
  content: string;
  description: string;
  labels: string[];
  priority: number;
  due?: { date: string; datetime?: string; is_recurring: boolean; string: string };
  project_id: string;
  child_order: number;
}

export interface TodoistProject {
  id: string;
  name: string;
  color: string;
  order: number;
  is_favorite: boolean;
}

export interface TodoistLabel {
  id: string;
  name: string;
  color: string;
  order: number;
  is_favorite: boolean;
}

export type QuadrantId = "q1" | "q2" | "q3" | "q4";
export type MatrixZoneId = QuadrantId | "sidebar";

export interface QuadrantDefinition {
  id: QuadrantId;
  title: string;
  subtitle: string;
  color: string;
}

export interface GroupedTasks {
  q1: TodoistTask[];
  q2: TodoistTask[];
  q3: TodoistTask[];
  q4: TodoistTask[];
  sidebar: TodoistTask[];
}
