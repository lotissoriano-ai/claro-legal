/** Server only. False where the documents service is not deployed, so its screens stay hidden. */
export function documentsEnabled(): boolean {
  return Boolean(process.env.DOCUMENTS_API_URL?.trim());
}
