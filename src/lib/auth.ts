import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  accessToken?: string;
  oauthState?: string;
}

const sessionOptions = {
  password: process.env.SESSION_SECRET || "fallback-secret-must-be-at-least-32-chars-long!!",
  cookieName: "eisenhower-todoist-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  return session.accessToken || null;
}

export async function requireAccessToken(): Promise<string> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error("Unauthorized");
  }
  return token;
}
