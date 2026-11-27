"use server";

import { revalidatePath } from "next/cache";
import { createFirmClient } from "@/lib/matters";
import { adminRouteLanguage } from "@/modules/m4-locale";

export async function addFirmClientAction(
  locale: string,
  clientName: string,
): Promise<{ ok: true; matterId: string } | { ok: false; message: string }> {
  const result = await createFirmClient(clientName, adminRouteLanguage(locale));
  if (!result.ok) {
    return { ok: false, message: result.message };
  }
  revalidatePath(`/${locale}/firm/matters`);
  revalidatePath(`/${locale}/firm/dashboard`);
  return { ok: true, matterId: result.matter.id };
}