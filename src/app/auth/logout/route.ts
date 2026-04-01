import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function POST() {
  const session = await getSession();
  session.destroy();

  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_BASE_URL}/`);
}
