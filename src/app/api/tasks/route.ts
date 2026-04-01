import { NextRequest, NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { getGroupedTasks } from "@/lib/todoist";

export async function GET(request: NextRequest) {
  try {
    const token = await requireAccessToken();
    const projectId = request.nextUrl.searchParams.get("project_id");

    if (!projectId) {
      return NextResponse.json(
        { error: "project_id is required" },
        { status: 400 }
      );
    }

    const grouped = await getGroupedTasks(token, projectId);
    return NextResponse.json(grouped);
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/tasks error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
