import { NextRequest, NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { updateTaskLabels } from "@/lib/todoist";
import { QuadrantId } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await requireAccessToken();
    const { id } = await params;
    const body = await request.json();
    const { quadrant, currentLabels } = body as {
      quadrant: QuadrantId;
      currentLabels: string[];
    };

    if (!quadrant || !currentLabels) {
      return NextResponse.json(
        { error: "quadrant and currentLabels are required" },
        { status: 400 }
      );
    }

    const updated = await updateTaskLabels(token, id, quadrant, currentLabels);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
