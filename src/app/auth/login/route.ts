import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  const state = crypto.randomUUID();
  session.oauthState = state;
  await session.save();

  const params = new URLSearchParams({
    client_id: process.env.TODOIST_CLIENT_ID!,
    scope: "data:read_write",
    state,
    redirect_uri: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/callback`,
  });

  return NextResponse.redirect(
    `https://todoist.com/oauth/authorize?${params.toString()}`
  );
}
