import Link from "next/link";
import { LifebuoyIcon } from "@/components/icons/UiIcons";
import { shellCopy } from "@/i18n/shell";
import { languageOf } from "@/lib/locale";

/** Fixed support entry on public auth pages (sign-in). */
export function SignInSupportLink({ locale }: { locale: string }) {
  const label = shellCopy(languageOf(locale)).nav.support;
  return (
    <div className="signin-support-fab">
      <Link className="signin-support-fab__link" href={`/${locale}/support/request`}>
        <LifebuoyIcon aria-hidden />
        <span>{label}</span>
      </Link>
    </div>
  );
}