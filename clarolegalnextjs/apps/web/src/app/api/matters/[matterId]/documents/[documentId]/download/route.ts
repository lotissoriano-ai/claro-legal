import { downloadDocument } from "@/lib/documentsBff";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ matterId: string; documentId: string }> },
) {
  const { matterId, documentId } = await params;
  return downloadDocument(matterId, documentId);
}
