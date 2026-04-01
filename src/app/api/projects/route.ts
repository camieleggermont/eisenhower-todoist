import { NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { getProjects } from "@/lib/todoist";

export async function GET() {
  try {
    const token = await requireAccessToken();
    const projects = await getProjects(token);
    return NextResponse.json(projects);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
