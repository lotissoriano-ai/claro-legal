import { type NextRequest } from "next/server";
import {
  proxyMetaWhatsappWebhookGet,
  proxyMetaWhatsappWebhookPost,
} from "@/lib/whatsappMetaWebhookProxy";

/**
 * Alias without `/v1` for Meta dashboards that use `/api/webhooks/whatsapp`.
 * Same handler as `/api/v1/webhooks/whatsapp`.
 */
export async function GET(req: NextRequest) {
  return proxyMetaWhatsappWebhookGet(req);
}

export async function POST(req: NextRequest) {
  return proxyMetaWhatsappWebhookPost(req);
}