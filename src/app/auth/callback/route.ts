import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/?error=oauth_denied`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/?error=missing_params`
    );
  }

  const session = await getSession();

  if (session.oauthState !== state) {
    session.oauthState = undefined;
    await session.save();
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/?error=invalid_state`
    );
  }

  // Exchange code for access token
  const tokenRes = await fetch("https://todoist.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.TODOIST_CLIENT_ID,
      client_secret: process.env.TODOIST_CLIENT_SECRET,
      code,
      redirect_uri: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/callback`,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/?error=token_exchange_failed`
    );
  }

  const { access_token } = await tokenRes.json();

  session.accessToken = access_token;
  session.oauthState = undefined;
  await session.save();

  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_BASE_URL}/matrix`);
}
