import { redirect } from "next/navigation";

/** Adding a question happens on the question list, not a separate page. */
export default async function NewQuestionPage({
  params,
}: {
  params: Promise<{ locale: string; draftId: string }>;
}) {
  const { locale, draftId } = await params;
  redirect(`/${locale}/admin/questionnaires/drafts/${draftId}`);
}
