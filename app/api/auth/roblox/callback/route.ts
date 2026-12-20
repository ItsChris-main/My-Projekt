import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { localRedirectUri, requestOrigin, safePicture, safeProfile } from "../../../../../src/lib/robloxAuth";
import { createSessionCookie, OAUTH_COOKIE, SESSION_COOKIE } from "../../../../../src/lib/session";
import type { RobloxUser } from "../../../../../src/types";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const raw = jar.get(OAUTH_COOKIE)?.value;
  const fail = NextResponse.redirect(new URL("/?login=fejl", requestOrigin(request)));

  if (!code || !state || !raw || !process.env.ROBLOX_CLIENT_ID || !process.env.ROBLOX_CLIENT_SECRET) {
    return fail;
  }

  let saved: { state?: string; verifier?: string };
  try {
    saved = JSON.parse(raw) as { state?: string; verifier?: string };
  } catch {
    return fail;
  }
  if (saved.state !== state || !saved.verifier) return fail;

  const redirectUri = localRedirectUri(request.url);
  if (!redirectUri) return NextResponse.redirect(new URL("/?login=redirect", requestOrigin(request)));

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    client_id: process.env.ROBLOX_CLIENT_ID,
    client_secret: process.env.ROBLOX_CLIENT_SECRET,
    code_verifier: saved.verifier,
  });

  const tokenResponse = await fetch("https://apis.roblox.com/oauth/v1/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!tokenResponse.ok) return fail;
  const tokens = (await tokenResponse.json()) as { access_token?: string };
  if (!tokens.access_token) return fail;

  const infoResponse = await fetch("https://apis.roblox.com/oauth/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  if (!infoResponse.ok) return fail;
  const info = (await infoResponse.json()) as {
    sub?: string;
    name?: string;
    nickname?: string;
    preferred_username?: string;
    picture?: string | null;
    profile?: string | null;
  };
  if (!info.sub) return fail;

  const user: RobloxUser = {
    id: info.sub,
    username: info.preferred_username || info.sub,
    displayName: info.nickname || info.name || info.preferred_username || "Roblox-spiller",
    picture: safePicture(info.picture),
    profile: safeProfile(info.profile),
  };

  const response = NextResponse.redirect(new URL("/", requestOrigin(request)));
  response.cookies.set(SESSION_COOKIE, createSessionCookie(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  response.cookies.set(OAUTH_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
