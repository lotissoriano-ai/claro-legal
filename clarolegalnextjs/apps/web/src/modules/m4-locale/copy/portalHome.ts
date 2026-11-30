import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type PortalHomeCopy = {
  brandTagline: string;
  heroTitle: string;
  heroSignedIn: string;
  heroGuest: string;
  enterWorkspace: string;
  portals: {
    client: { title: string; description: string };
    firm: { title: string; description: string };
    adminStaff: { title: string; description: string };
  };
  noWorkspace: {
    title: string;
    signedInAs: (email: string) => string;
    signedInGeneric: string;
    purchaseHint: string;
    checkout: string;
    supportLink: string;
    signOut: string;
    wrongAccount: string;
  };
};

const EN: PortalHomeCopy = {
  brandTagline: "Clarity in legal paperwork",
  heroTitle: "Legal forms with confidence, not confusion.",
  heroSignedIn:
    "A secure workspace for self-represented clients and partner firms. The portals below follow the access granted to this account.",
  heroGuest:
    "A secure workspace for self-represented clients and partner firms. Complete your purchase to open your client workspace.",
  enterWorkspace: "Enter workspace",
  portals: {
    client: {
      title: "Client workspace",
      description:
        "Continue your questionnaire, review generated court forms, and manage signatures in one guided flow.",
    },
    firm: {
      title: "Law firm portal",
      description:
        "Oversee client matters, track firm discounts, and collaborate without exposing sensitive case details in email.",
    },
    adminStaff: {
      title: "AdminStaff",
      description:
        "Entitlements, firms, analytics, and operational controls aligned with Claro Legal service boundaries.",
    },
  },
  noWorkspace: {
    title: "No active purchase for this account",
    signedInAs: (email) =>
      `You are signed in as ${email}, but we do not see a completed purchase linked to this account yet.`,
    signedInGeneric: "You are signed in, but we do not see a completed purchase linked to this account yet.",
    purchaseHint:
      "Complete checkout on the Claro store using this same email, then open the Start your matter link from your confirmation email. Access usually appears within a minute after payment.",
    checkout: "Go to checkout",
    supportLink: "Paid but can't get in?",
    signOut: "Sign out",
    wrongAccount: "Wrong account? Sign out and use the email from your purchase.",
  },
};

const ES: PortalHomeCopy = {
  brandTagline: "Claridad en trámites legales",
  heroTitle: "Formularios legales con confianza, sin confusión.",
  heroSignedIn:
    "Un espacio seguro para clientes y bufetes asociados. Los portales siguen el acceso asignado a esta cuenta.",
  heroGuest:
    "Un espacio seguro para clientes y bufetes asociados. Complete su compra para abrir el espacio del cliente.",
  enterWorkspace: "Entrar al espacio",
  portals: {
    client: {
      title: "Espacio del cliente",
      description:
        "Continúe el cuestionario, revise formularios judiciales generados y gestione firmas en un solo flujo guiado.",
    },
    firm: {
      title: "Portal del bufete",
      description:
        "Supervise asuntos de clientes, descuentos del bufete y colabore sin exponer datos sensibles por correo.",
    },
    adminStaff: {
      title: "Personal administrativo",
      description:
        "Derechos, bufetes, analíticas y controles operativos según los límites de servicio de Claro Legal.",
    },
  },
  noWorkspace: {
    title: "No hay compra activa para esta cuenta",
    signedInAs: (email) =>
      `Inició sesión como ${email}, pero aún no vemos una compra completada vinculada a esta cuenta.`,
    signedInGeneric: "Inició sesión, pero aún no vemos una compra completada vinculada a esta cuenta.",
    purchaseHint:
      "Complete el pago en la tienda Claro con el mismo correo y abra el enlace Inicie su asunto del correo de confirmación. El acceso suele aparecer en un minuto.",
    checkout: "Ir al pago",
    supportLink: "¿Pagó y no puede entrar?",
    signOut: "Cerrar sesión",
    wrongAccount: "¿Cuenta equivocada? Cierre sesión y use el correo de su compra.",
  },
};

export function portalHomeCopy(language: AppLanguage): PortalHomeCopy {
  return pickLang(language, EN, ES);
}