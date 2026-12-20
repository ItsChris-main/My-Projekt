import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import type { RobloxUser } from "../types";

type SessionPayload = {
  user: RobloxUser;
  exp: number;
};

const globalStore = globalThis as typeof globalThis & { __klarkitSessionSecret?: string };

function secret(): string {
  if (!globalStore.__klarkitSessionSecret) {
    globalStore.__klarkitSessionSecret = randomBytes(32).toString("hex");
  }
  return globalStore.__klarkitSessionSecret;
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSessionCookie(user: RobloxUser): string {
  const payload: SessionPayload = {
    user,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readSessionCookie(raw: string | undefined): RobloxUser | null {
  if (!raw) return null;
  const [body, signature] = raw.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!payload?.user?.id || payload.exp < Date.now()) return null;
    return payload.user;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = "klarkit_session";
export const OAUTH_COOKIE = "klarkit_oauth";
