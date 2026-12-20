import { NextResponse } from "next/server";
import { detectProvider, listMissingKeyNames } from "@/lib/providers";
import type { StatusResponse } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const provider = detectProvider();
  const body: StatusResponse = provider
    ? {
        mode: "live",
        provider: provider.name,
        model: provider.model,
        missing: [],
      }
    : {
        mode: "demo",
        provider: null,
        model: null,
        missing: listMissingKeyNames(),
      };

  return NextResponse.json(body);
}
