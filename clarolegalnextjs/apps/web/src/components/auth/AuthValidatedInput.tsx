"use client";

import { useEffect, useRef, type InputHTMLAttributes } from "react";
import type { AppLanguage } from "@/lib/locale";
import { applyInputValidationMessages } from "@/modules/m4-locale/copy/validation";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  locale: string;
  field: "email" | "password";
  type?: "email" | "password";
};

export function AuthValidatedInput({ locale, field, type, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const lang: AppLanguage = locale === "es" ? "es" : "en";

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    applyInputValidationMessages(node, lang, field);
  }, [field, lang]);

  return <input ref={ref} type={type ?? field} {...rest} />;
}