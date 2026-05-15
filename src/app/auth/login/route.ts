import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getSession();
  const state = crypto.randomUUID();
  session.oauthState = state;
  await session.save();

  const redirectUri = new URL("/auth/callback", request.url).toString();

  const params = new URLSearchParams({
    client_id: process.env.TODOIST_CLIENT_ID!,
    scope: "data:read_write",
    state,
    redirect_uri: redirectUri,
  });

  return NextResponse.redirect(
    `https://app.todoist.com/oauth/authorize?${params.toString()}`
  );
}
