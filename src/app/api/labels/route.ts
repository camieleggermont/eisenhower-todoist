import { NextResponse } from "next/server";
import { requireAccessToken } from "@/lib/auth";
import { getLabels, ensureMatrixLabels } from "@/lib/todoist";

export async function GET() {
  try {
    const token = await requireAccessToken();
    const labels = await getLabels(token);
    return NextResponse.json(labels);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST() {
  try {
    const token = await requireAccessToken();
    await ensureMatrixLabels(token);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
