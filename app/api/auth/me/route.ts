import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { aiMode } from "../../../../src/lib/aiDesign";
import { localRedirectUri, robloxConfigured } from "../../../../src/lib/robloxAuth";
import { readSessionCookie, SESSION_COOKIE } from "../../../../src/lib/session";

export async function GET(request: Request) {
  const jar = await cookies();
  const user = readSessionCookie(jar.get(SESSION_COOKIE)?.value);
  return NextResponse.json({
    user,
    robloxReady: robloxConfigured() && Boolean(localRedirectUri(request.url)),
    aiMode: aiMode(),
  });
}
