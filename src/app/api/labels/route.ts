import { NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { getLabels, ensureMatrixLabels } from "@/lib/todoist";

export async function GET() {
  try {
    const token = await requireAccessToken();
    const labels = await getLabels(token);
    return NextResponse.json(labels);
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/labels error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const token = await requireAccessToken();
    await ensureMatrixLabels(token);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/labels error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
