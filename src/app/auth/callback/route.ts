import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const appUrl = new URL("/", request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    appUrl.searchParams.set("error", "oauth_denied");
    return NextResponse.redirect(appUrl);
  }

  if (!code || !state) {
    appUrl.searchParams.set("error", "missing_params");
    return NextResponse.redirect(appUrl);
  }

  const session = await getSession();

  if (session.oauthState !== state) {
    session.oauthState = undefined;
    await session.save();
    appUrl.searchParams.set("error", "invalid_state");
    return NextResponse.redirect(appUrl);
  }

  const redirectUri = new URL("/auth/callback", request.url).toString();

  // Exchange code for access token
  const tokenRes = await fetch("https://api.todoist.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.TODOIST_CLIENT_ID,
      client_secret: process.env.TODOIST_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    appUrl.searchParams.set("error", "token_exchange_failed");
    return NextResponse.redirect(appUrl);
  }

  const { access_token } = await tokenRes.json();

  if (!access_token) {
    appUrl.searchParams.set("error", "missing_access_token");
    return NextResponse.redirect(appUrl);
  }

  session.accessToken = access_token;
  session.oauthState = undefined;
  await session.save();

  return NextResponse.redirect(new URL("/matrix", request.url));
}
