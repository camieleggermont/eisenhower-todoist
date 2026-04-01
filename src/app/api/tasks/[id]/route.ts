import { NextRequest, NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { updateTaskLabels, completeTask, updateTask } from "@/lib/todoist";
import { MatrixZoneId, QuadrantId } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await requireAccessToken();
    const { id } = await params;
    const body = await request.json();
    const { action, quadrant, targetZone, currentLabels, removeDue, dueString } = body as {
      action?: string;
      quadrant?: QuadrantId;
      targetZone?: MatrixZoneId;
      currentLabels?: string[];
      removeDue?: boolean;
      dueString?: string;
    };

    if (action === "complete") {
      await completeTask(token, id);
      return NextResponse.json({ ok: true });
    }

    if (action === "remove_due") {
      const updated = await updateTask(token, id, { due_string: "no date" });
      return NextResponse.json(updated);
    }

    if (action === "set_due") {
      if (!dueString) {
        return NextResponse.json(
          { error: "dueString is required" },
          { status: 400 }
        );
      }
      const updated = await updateTask(token, id, { due_date: dueString });
      return NextResponse.json(updated);
    }

    const resolvedTargetZone = targetZone || quadrant;

    if (!resolvedTargetZone || !currentLabels) {
      return NextResponse.json(
        { error: "targetZone and currentLabels are required" },
        { status: 400 }
      );
    }

    const updated = await updateTaskLabels(token, id, resolvedTargetZone, currentLabels);

    if (removeDue) {
      await updateTask(token, id, { due_string: "no date" });
    }

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("PATCH /api/tasks error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
