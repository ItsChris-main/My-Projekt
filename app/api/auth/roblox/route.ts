import { NextResponse } from "next/server";
import { localRedirectUri, pkceChallenge, randomToken, requestOrigin, robloxConfigured } from "../../../../src/lib/robloxAuth";
import { OAUTH_COOKIE } from "../../../../src/lib/session";

export async function GET(request: Request) {
  if (!robloxConfigured()) {
    return NextResponse.redirect(new URL("/?login=mangler", requestOrigin(request)));
  }
  const redirectUri = localRedirectUri(request.url);
  if (!redirectUri) {
    return NextResponse.redirect(new URL("/?login=redirect", requestOrigin(request)));
  }

  const state = randomToken();
  const verifier = randomToken(32);
  const nonce = randomToken();
  const authorize = new URL("https://apis.roblox.com/oauth/v1/authorize");
  authorize.searchParams.set("client_id", process.env.ROBLOX_CLIENT_ID!);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("scope", "openid profile");
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("nonce", nonce);
  authorize.searchParams.set("code_challenge", pkceChallenge(verifier));
  authorize.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authorize);
  response.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, verifier, nonce }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return response;
}
