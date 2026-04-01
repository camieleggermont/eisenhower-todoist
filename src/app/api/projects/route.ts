import { NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { getProjects } from "@/lib/todoist";

export async function GET() {
  try {
    const token = await requireAccessToken();
    const projects = await getProjects(token);
    return NextResponse.json(projects);
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/projects error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
