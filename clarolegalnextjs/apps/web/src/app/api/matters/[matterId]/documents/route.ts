import { listDocuments } from "@/lib/documentsBff";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ matterId: string }> }) {
  return listDocuments((await params).matterId);
}
