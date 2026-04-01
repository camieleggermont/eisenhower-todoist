import { NextRequest, NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { updateTaskLabels, completeTask, updateTask } from "@/lib/todoist";
import { QuadrantId } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await requireAccessToken();
    const { id } = await params;
    const body = await request.json();
    const { action, quadrant, currentLabels, removeDue, dueString } = body as {
      action?: string;
      quadrant?: QuadrantId;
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

    if (!quadrant || !currentLabels) {
      return NextResponse.json(
        { error: "quadrant and currentLabels are required" },
        { status: 400 }
      );
    }

    const updated = await updateTaskLabels(token, id, quadrant, currentLabels);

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
