import { createHash, randomBytes } from "crypto";

export function robloxConfigured(): boolean {
  return Boolean(process.env.ROBLOX_CLIENT_ID && process.env.ROBLOX_CLIENT_SECRET);
}

export function randomToken(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

export function pkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function requestOrigin(request: Request): string {
  const configured = process.env.ROBLOX_REDIRECT_URI?.trim();
  if (configured) return new URL(configured).origin;
  const host = request.headers.get("host") ?? "";
  if (host.startsWith("127.0.0.1") || host.startsWith("localhost")) return `http://${host}`;
  return new URL(request.url).origin;
}

export function localRedirectUri(requestUrl: string): string | null {
  const configured = process.env.ROBLOX_REDIRECT_URI?.trim();
  if (configured) return configured;
  const url = new URL(requestUrl);
  if (url.hostname === "127.0.0.1" || url.hostname === "localhost") {
    return `${url.origin}/api/auth/roblox/callback`;
  }
  return null;
}

export function safePicture(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname === "rbxcdn.com" || parsed.hostname.endsWith(".rbxcdn.com")) return parsed.toString();
    if (parsed.hostname === "roblox.com" || parsed.hostname.endsWith(".roblox.com")) return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

export function safeProfile(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname === "www.roblox.com" || parsed.hostname === "roblox.com") return parsed.toString();
    return null;
  } catch {
    return null;
  }
}
