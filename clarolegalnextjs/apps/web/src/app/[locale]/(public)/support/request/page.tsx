import { PublicPortalHeader } from "@/modules/m4-locale";
import { SupportCallbackForm } from "@/components/support/SupportCallbackForm";
import { supportPublicCopy } from "@/modules/m4-locale/copy/supportPortal";
import { adminRouteLanguage } from "@/modules/m4-locale";

export default async function SupportRequestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = adminRouteLanguage(locale);
  const copy = supportPublicCopy(lang);

  return (
    <main className="portal launch-page">
      <PublicPortalHeader homeHref={`/${locale}`} />
      <div className="portal-hero" style={{ maxWidth: "32rem", margin: "0 auto", textAlign: "left" }}>
        <h1 style={{ textAlign: "center" }}>{copy.pageTitle}</h1>
        <p className="timeline-meta" style={{ textAlign: "center" }}>
          {copy.pageSubtitle}
        </p>
        <SupportCallbackForm locale={locale} sourcePortal="public" />
      </div>
    </main>
  );
}