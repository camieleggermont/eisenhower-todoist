import { MatrixZoneId, QuadrantDefinition, QuadrantId } from "./types";

export const LABEL_URGENT = "@urgent";
export const LABEL_IMPORTANT = "@important";
export const LABEL_IN_MATRIX = "@matrix";

export const QUADRANTS: Record<QuadrantId, QuadrantDefinition> = {
  q1: {
    id: "q1",
    title: "Do First",
    subtitle: "Urgent & Important",
    color: "red",
  },
  q2: {
    id: "q2",
    title: "Schedule",
    subtitle: "Important, Not Urgent",
    color: "blue",
  },
  q3: {
    id: "q3",
    title: "Delegate",
    subtitle: "Urgent, Not Important",
    color: "yellow",
  },
  q4: {
    id: "q4",
    title: "Eliminate",
    subtitle: "Neither Urgent nor Important",
    color: "gray",
  },
};

export function classifyTask(labels: string[]): QuadrantId | null {
  if (!labels.includes(LABEL_IN_MATRIX)) {
    return null;
  }

  const hasUrgent = labels.includes(LABEL_URGENT);
  const hasImportant = labels.includes(LABEL_IMPORTANT);

  if (hasUrgent && hasImportant) return "q1";
  if (hasImportant) return "q2";
  if (hasUrgent) return "q3";
  return "q4";
}

export function computeLabels(
  currentLabels: string[],
  targetZone: MatrixZoneId
): string[] {
  const otherLabels = currentLabels.filter(
    (l) => l !== LABEL_URGENT && l !== LABEL_IMPORTANT && l !== LABEL_IN_MATRIX
  );

  if (targetZone === "sidebar") {
    return otherLabels;
  }

  const matrixLabels: string[] = [];
  matrixLabels.push(LABEL_IN_MATRIX);
  if (targetZone === "q1" || targetZone === "q3")
    matrixLabels.push(LABEL_URGENT);
  if (targetZone === "q1" || targetZone === "q2")
    matrixLabels.push(LABEL_IMPORTANT);
  return [...otherLabels, ...matrixLabels];
}
