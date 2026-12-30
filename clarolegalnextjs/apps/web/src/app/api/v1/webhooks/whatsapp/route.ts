import { type NextRequest } from "next/server";
import {
  proxyMetaWhatsappWebhookGet,
  proxyMetaWhatsappWebhookPost,
} from "@/lib/whatsappMetaWebhookProxy";

/** Meta callback: verify (GET) and inbound messages — proxied to notification-service. */
export async function GET(req: NextRequest) {
  return proxyMetaWhatsappWebhookGet(req);
}

export async function POST(req: NextRequest) {
  return proxyMetaWhatsappWebhookPost(req);
}