import Link from "next/link";
import { PublicPortalHeader } from "@/modules/m4-locale";
import { SupportCallbackForm } from "@/components/support/SupportCallbackForm";
import { supportPublicCopy } from "@/modules/m4-locale/copy/supportPortal";
import { languageOf } from "@/lib/locale";

export default async function SupportRequestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const copy = supportPublicCopy(lang);

  return (
    <div className="app-bg">
      <main className="portal signin-page support-page">
        <PublicPortalHeader homeHref={`/${locale}`} variant="signin" />
        <section className="panel signin-panel support-panel" aria-labelledby="support-request-title">
          <div className="panel-header">
            <h2 id="support-request-title" className="signin-title">
              {copy.pageTitle}
            </h2>
          </div>
          <div className="panel-body">
            <SupportCallbackForm locale={locale} sourcePortal="public" />
            <p className="signin-meta">
              <Link href={`/${locale}`}>{copy.backHome}</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}