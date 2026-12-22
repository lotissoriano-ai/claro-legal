import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type PurchaseAddonCard = {
  title: string;
  detail: string;
  price: string;
};

export type PurchaseAddonsCopy = {
  pageTitle: string;
  pageSubtitle: string;
  eyebrow: string;
  sectionTitle: string;
  optionalBadge: string;
  lead: string;
  footnote: string;
  cta: string;
  addons: PurchaseAddonCard[];
};

const EN: PurchaseAddonsCopy = {
  pageTitle: "Purchase add-on",
  pageSubtitle: "Optional services you can add to your package.",
  eyebrow: "Make it yours",
  sectionTitle: "Add extra support",
  optionalBadge: "Optional",
  lead: "Choose only what you need. You can continue without any add-ons.",
  footnote: "Prices and availability are confirmed on the Claro pricing site when you check out.",
  cta: "View pricing & purchase add-ons",
  addons: [
    { title: "30-min doc specialist consult", detail: "Additional session", price: "+$250.00" },
    { title: "45-min lawyer consult", detail: "Additional session", price: "+$500.00" },
    { title: "Mediation session", detail: "Additional session", price: "+$750.00" },
    { title: "E-Filing", detail: "Filing service for this package", price: "+$100.00" },
  ],
};

const ES: PurchaseAddonsCopy = {
  pageTitle: "Comprar complemento",
  pageSubtitle: "Servicios opcionales que puede añadir a su paquete.",
  eyebrow: "Hágalo suyo",
  sectionTitle: "Soporte adicional",
  optionalBadge: "Opcional",
  lead: "Elija solo lo que necesita. Puede continuar sin complementos.",
  footnote: "Los precios y la disponibilidad se confirman en el sitio de precios de Claro al pagar.",
  cta: "Ver precios y comprar complementos",
  addons: [
    { title: "Consulta de 30 min con especialista", detail: "Sesión adicional", price: "+$250.00" },
    { title: "Consulta de 45 min con abogado", detail: "Sesión adicional", price: "+$500.00" },
    { title: "Sesión de mediación", detail: "Sesión adicional", price: "+$750.00" },
    { title: "Presentación electrónica", detail: "Servicio de archivo para este paquete", price: "+$100.00" },
  ],
};

export function purchaseAddonsCopy(language: AppLanguage): PurchaseAddonsCopy {
  return pickLang(language, EN, ES);
}