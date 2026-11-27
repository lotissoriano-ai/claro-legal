import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import type { NextRequest } from "next/server";
import { forwardToCase } from "@/lib/caseBff";
import { requireEnv } from "@/lib/requiredEnv";

export const dynamic = "force-dynamic";

const accessApiUrl = requireEnv("ACCESS_API_URL");

type Context = { params: Promise<{ matterId: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  const { matterId } = await params;
  return forwardToCase(request, matterId, "/questionnaire/state", "GET");
}

export async function POST(request: NextRequest, { params }: Context) {
  const { matterId } = await params;
  const caseResponse = await forwardToCase(request, matterId, "/questionnaire", "POST");
  if (caseResponse.status >= 200 && caseResponse.status < 300) {
    const token = await getAccessTokenAsync();
    if (token) {
      try {
        await fetch(`${accessApiUrl}/api/v1/matters/${matterId.toLowerCase()}/questionnaire/begin`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
          cache: "no-store",
          signal: AbortSignal.timeout(10_000),
        });
      } catch {
        // Case questionnaire is started; lifecycle advance is best-effort.
      }
    }
  }
  return caseResponse;
}
