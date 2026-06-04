import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabaseClient.js";
import { generateAllDocuments } from "./docGenerator.jsx";

// ── Bilingual UI Sections & Questions ────────────────────────────────────────
const SECTIONS = [
  {
    id: "plaintiff",
    title: "Su Información",
    englishTitle: "Your Information",
    subtitle: "La persona que solicita el divorcio (Demandante)",
    englishSubtitle: "The person filing for divorce (Plaintiff)",
    icon: "👤",
    fields: [
      { id: "p_first", label: "Nombre", englishLabel: "First Name", type: "text", required: true },
      { id: "p_middle", label: "Segundo Nombre", englishLabel: "Middle Name", type: "text" },
      { id: "p_last", label: "Apellido", englishLabel: "Last Name", type: "text", required: true },
      { id: "p_maiden", label: "Apellido de Soltera/o (si aplica)", englishLabel: "Maiden Name (if applicable)", type: "text" },
      { id: "p_address", label: "Dirección", englishLabel: "Address", type: "text", required: true },
      { id: "p_city", label: "Ciudad", englishLabel: "City", type: "text", required: true },
      { id: "p_state", label: "Estado", englishLabel: "State", type: "text", required: true, defaultValue: "New York" },
      { id: "p_zip", label: "Código Postal", englishLabel: "ZIP Code", type: "text", required: true },
      { id: "p_county", label: "Condado", englishLabel: "County", type: "text", required: true,
        hint: "El condado donde presentará el caso", englishHint: "The county where you will file the case" },
      { id: "p_phone", label: "Número de Teléfono", englishLabel: "Phone Number", type: "tel" },
      { id: "p_email", label: "Correo Electrónico", englishLabel: "Email", type: "email" },
      { id: "p_dob", label: "Fecha de Nacimiento", englishLabel: "Date of Birth", type: "date", required: true },
      { id: "p_has_ssn", label: "¿Tiene número de Seguro Social?", englishLabel: "Do you have a Social Security Number?", type: "radio", required: true,
        options: ["Sí", "No"], englishOptions: ["Yes", "No"],
        hint: "Si no tiene SSN, déjelo en blanco — el tribunal lo aceptará así", englishHint: "If you don't have an SSN, it will be left blank on court forms" },
      { id: "p_ssn", label: "Número de Seguro Social", englishLabel: "Social Security Number", type: "text",
        showIf: { id: "p_has_ssn", value: "Sí" },
        hint: "Formato: 123-45-6789 — Solo se usa para registros del tribunal", englishHint: "Format: 123-45-6789 — Used only for court records" },
    ],
  },
  {
    id: "defendant",
    title: "Información del Cónyuge",
    englishTitle: "Spouse Information",
    subtitle: "El otro cónyuge (Demandado/a)",
    englishSubtitle: "The other spouse (Defendant)",
    icon: "👤",
    fields: [
      { id: "d_first", label: "Nombre", englishLabel: "First Name", type: "text", required: true },
      { id: "d_middle", label: "Segundo Nombre", englishLabel: "Middle Name", type: "text" },
      { id: "d_last", label: "Apellido", englishLabel: "Last Name", type: "text", required: true },
      { id: "d_maiden", label: "Apellido de Soltera/o (si aplica)", englishLabel: "Maiden Name (if applicable)", type: "text" },
      { id: "d_address", label: "Dirección", englishLabel: "Address", type: "text", required: true },
      { id: "d_city", label: "Ciudad", englishLabel: "City", type: "text", required: true },
      { id: "d_state", label: "Estado", englishLabel: "State", type: "text", required: true },
      { id: "d_zip", label: "Código Postal", englishLabel: "ZIP Code", type: "text", required: true },
      { id: "d_phone", label: "Número de Teléfono", englishLabel: "Phone Number", type: "tel" },
      { id: "d_dob", label: "Fecha de Nacimiento", englishLabel: "Date of Birth", type: "date" },
      { id: "d_has_ssn", label: "¿Tiene número de Seguro Social?", englishLabel: "Does your spouse have a Social Security Number?", type: "radio",
        options: ["Sí", "No"], englishOptions: ["Yes", "No"],
        hint: "Si no tiene SSN, déjelo en blanco — el tribunal lo aceptará así", englishHint: "If they don't have an SSN, it will be left blank on court forms" },
      { id: "d_ssn", label: "Número de Seguro Social del Cónyuge", englishLabel: "Spouse's Social Security Number", type: "text",
        showIf: { id: "d_has_ssn", value: "Sí" },
        hint: "Formato: 123-45-6789", englishHint: "Format: 123-45-6789" },
    ],
  },
  {
    id: "marriage",
    title: "Detalles del Matrimonio",
    englishTitle: "Marriage Details",
    subtitle: "Información sobre su matrimonio",
    englishSubtitle: "Information about your marriage",
    icon: "💍",
    fields: [
      { id: "m_date", label: "Fecha del Matrimonio", englishLabel: "Date of Marriage", type: "date", required: true },
      { id: "m_city", label: "Ciudad donde se casaron", englishLabel: "City where you were married", type: "text", required: true },
      { id: "m_county", label: "Condado donde se casaron", englishLabel: "County where you were married", type: "select",
        options: ["Albany", "Allegany", "Bronx", "Broome", "Cattaraugus", "Cayuga", "Chautauqua", "Chemung", "Chenango", "Clinton", "Columbia", "Cortland", "Delaware", "Dutchess", "Erie", "Essex", "Franklin", "Fulton", "Genesee", "Greene", "Hamilton", "Herkimer", "Jefferson", "Kings (Brooklyn)", "Lewis", "Livingston", "Madison", "Monroe", "Montgomery", "Nassau", "New York (Manhattan)", "Niagara", "Oneida", "Onondaga", "Ontario", "Orange", "Orleans", "Oswego", "Otsego", "Putnam", "Queens", "Rensselaer", "Richmond (Staten Island)", "Rockland", "St. Lawrence", "Saratoga", "Schenectady", "Schoharie", "Schuyler", "Seneca", "Steuben", "Suffolk", "Sullivan", "Tioga", "Tompkins", "Ulster", "Warren", "Washington", "Wayne", "Westchester", "Wyoming", "Yates", "Fuera de Nueva York"],
        englishOptions: ["Albany", "Allegany", "Bronx", "Broome", "Cattaraugus", "Cayuga", "Chautauqua", "Chemung", "Chenango", "Clinton", "Columbia", "Cortland", "Delaware", "Dutchess", "Erie", "Essex", "Franklin", "Fulton", "Genesee", "Greene", "Hamilton", "Herkimer", "Jefferson", "Kings (Brooklyn)", "Lewis", "Livingston", "Madison", "Monroe", "Montgomery", "Nassau", "New York (Manhattan)", "Niagara", "Oneida", "Onondaga", "Ontario", "Orange", "Orleans", "Oswego", "Otsego", "Putnam", "Queens", "Rensselaer", "Richmond (Staten Island)", "Rockland", "St. Lawrence", "Saratoga", "Schenectady", "Schoharie", "Schuyler", "Seneca", "Steuben", "Suffolk", "Sullivan", "Tioga", "Tompkins", "Ulster", "Warren", "Washington", "Wayne", "Westchester", "Wyoming", "Yates", "Outside New York"] },
      { id: "m_county_other", label: "Condado donde se casaron", englishLabel: "County where you were married",
        type: "text", showIf: { id: "m_county", value: "Fuera de Nueva York" },
        hint: "Puede encontrarlo en su certificado de matrimonio — generalmente aparece en la parte superior del documento.",
        englishHint: "You can find this on your marriage certificate — it's usually listed at the top of the document." },
      { id: "m_state", label: "Estado/País donde se casaron", englishLabel: "State/Country where you were married", type: "text", required: true },
      { id: "m_type", label: "Tipo de Ceremonia", englishLabel: "Type of Ceremony", type: "select", required: true,
        options: ["Civil (Alcaldía/Tribunal)", "Religiosa", "Otra"],
        englishOptions: ["Civil (City Hall/Court)", "Religious", "Other"] },
      { id: "sep_date", label: "Fecha de Separación", englishLabel: "Date of Separation", type: "date", required: true,
        hint: "La fecha en que dejaron de vivir juntos como pareja",
        englishHint: "The date you stopped living together as a couple" },
      { id: "ny_resident_years", label: "¿Cuánto tiempo ha vivido en Nueva York?", englishLabel: "How long have you lived in New York?", type: "select", required: true,
        options: ["Menos de 1 año", "1–2 años", "Más de 2 años (todo el matrimonio)", "Más de 2 años antes de la demanda"],
        englishOptions: ["Less than 1 year", "1–2 years", "2+ years (entire marriage)", "2+ years before action commenced"] },
      { id: "ground", label: "Motivo del Divorcio", englishLabel: "Grounds for Divorce", type: "select", required: true,
        options: ["Ruptura irreparable del matrimonio por al menos 6 meses (DRL §170(7)) — más común"],
        englishOptions: ["Irretrievable breakdown of the marriage for at least 6 months (DRL §170(7)) — most common"] },
    ],
  },
  {
    id: "children",
    title: "Hijos",
    englishTitle: "Children",
    subtitle: "Información sobre hijos menores de edad",
    englishSubtitle: "Information about minor children",
    icon: "👶",
    fields: [
      { id: "has_children", label: "¿Tienen hijos menores de edad juntos?", englishLabel: "Do you have minor children together?", type: "radio", required: true,
        options: ["Sí", "No"], englishOptions: ["Yes", "No"] },
      { id: "num_children", label: "Número de hijos", englishLabel: "Number of children", type: "number", showIf: { id: "has_children", value: "Sí" } },
      { id: "child1_name", label: "Hijo 1 — Nombre Completo", englishLabel: "Child 1 — Full Name", type: "text", showIf: { id: "has_children", value: "Sí" } },
      { id: "child1_dob", label: "Hijo 1 — Fecha de Nacimiento", englishLabel: "Child 1 — Date of Birth", type: "date", showIf: { id: "has_children", value: "Sí" } },
      { id: "child2_name", label: "Hijo 2 — Nombre Completo (si aplica)", englishLabel: "Child 2 — Full Name (if applicable)", type: "text", showIf: { id: "has_children", value: "Sí" } },
      { id: "child2_dob", label: "Hijo 2 — Fecha de Nacimiento", englishLabel: "Child 2 — Date of Birth", type: "date", showIf: { id: "has_children", value: "Sí" } },
      { id: "child3_name", label: "Hijo 3 — Nombre Completo (si aplica)", englishLabel: "Child 3 — Full Name (if applicable)", type: "text", showIf: { id: "has_children", value: "Sí" } },
      { id: "child3_dob", label: "Hijo 3 — Fecha de Nacimiento", englishLabel: "Child 3 — Date of Birth", type: "date", showIf: { id: "has_children", value: "Sí" } },
      { id: "custody", label: "Acuerdo de Custodia", englishLabel: "Custody Arrangement", type: "select", showIf: { id: "has_children", value: "Sí" },
        options: ["El Demandante tiene custodia exclusiva", "El Demandado tiene custodia exclusiva", "Custodia compartida"],
        englishOptions: ["Plaintiff has sole custody", "Defendant has sole custody", "Joint custody"] },
      { id: "primary_residence", label: "Los hijos viven principalmente con", englishLabel: "Children primarily live with", type: "select", showIf: { id: "has_children", value: "Sí" },
        options: ["El Demandante", "El Demandado", "Dividido por igual"],
        englishOptions: ["Plaintiff", "Defendant", "Split equally"] },
    ],
  },
  {
    id: "support",
    title: "Manutención de los Hijos",
    englishTitle: "Child Support",
    subtitle: "Apoyo económico para los hijos menores",
    englishSubtitle: "Financial support for minor children",
    icon: "💰",
    fields: [
      { id: "p_income", label: "Su Ingreso Bruto Anual ($)", englishLabel: "Your Annual Gross Income ($)", type: "number", showIf: { id: "has_children", value: "Sí" },
        hint: "De su declaración de impuestos más reciente", englishHint: "From your most recent tax return" },
      { id: "d_income", label: "Ingreso Bruto Anual de su Cónyuge ($)", englishLabel: "Spouse's Annual Gross Income ($)", type: "number", showIf: { id: "has_children", value: "Sí" } },
      { id: "support_payer", label: "¿Quién pagará la manutención?", englishLabel: "Who will pay child support?", type: "select", showIf: { id: "has_children", value: "Sí" },
        options: ["El Demandante le paga al Demandado", "El Demandado le paga al Demandante", "Sin manutención (explicar en notas)"],
        englishOptions: ["Plaintiff pays Defendant", "Defendant pays Plaintiff", "No child support (explain in notes)"] },
      { id: "support_amount", label: "Monto Mensual Acordado ($)", englishLabel: "Agreed Monthly Amount ($)", type: "number",
        showIf: { id: "has_children", value: "Sí" },
        hint: "Deje en blanco para usar la fórmula NY CSSA", englishHint: "Leave blank to use the NY CSSA formula" },
      { id: "health_insurance", label: "¿Quién proporciona seguro médico a los hijos?", englishLabel: "Who provides health insurance for the children?", type: "select",
        showIf: { id: "has_children", value: "Sí" },
        options: ["El Demandante", "El Demandado", "Ambos / Plan conjunto", "Los hijos tienen Medicaid/CHIP"],
        englishOptions: ["Plaintiff", "Defendant", "Both / Joint plan", "Children covered by Medicaid/CHIP"] },
    ],
  },
  {
    id: "property",
    title: "Bienes y Activos",
    englishTitle: "Assets & Property",
    subtitle: "División de los bienes matrimoniales",
    englishSubtitle: "Division of marital property",
    icon: "🏠",
    fields: [
      { id: "has_real_estate", label: "¿Alguno de ustedes es dueño de bienes raíces?", englishLabel: "Does either of you own real estate?", type: "radio",
        options: ["Sí", "No"], englishOptions: ["Yes", "No"], required: true },
      { id: "real_estate_address", label: "Dirección de la Propiedad", englishLabel: "Property Address", type: "text", showIf: { id: "has_real_estate", value: "Sí" } },
      { id: "real_estate_when", label: "¿Cuándo se compró la propiedad?", englishLabel: "When was the property purchased?", type: "select",
        showIf: { id: "has_real_estate", value: "Sí" },
        options: ["Antes del matrimonio", "Durante el matrimonio", "Antes y refinanciado durante el matrimonio"],
        englishOptions: ["Before the marriage", "During the marriage", "Before, but refinanced during the marriage"],
        hint: "La propiedad comprada antes del matrimonio puede ser bien separado",
        englishHint: "Property purchased before the marriage may be separate property" },
      { id: "real_estate_titled", label: "¿A nombre de quién está la propiedad?", englishLabel: "Whose name is the property in?", type: "select",
        showIf: { id: "has_real_estate", value: "Sí" },
        options: ["Solo del Demandante", "Solo del Demandado", "Ambos (título conjunto)"],
        englishOptions: ["Plaintiff only", "Defendant only", "Both (joint title)"] },
      { id: "real_estate_disposition", label: "¿Qué pasará con la propiedad?", englishLabel: "What will happen to the property?", type: "select",
        showIf: { id: "has_real_estate", value: "Sí" },
        options: ["El Demandante la conserva", "El Demandado la conserva", "Vender y dividir las ganancias", "Otro acuerdo"],
        englishOptions: ["Plaintiff keeps it", "Defendant keeps it", "Sell and split proceeds", "Other arrangement"] },
      { id: "has_pension", label: "¿Alguno tiene pensión o cuenta de jubilación?", englishLabel: "Does either of you have a pension or retirement account?", type: "radio",
        options: ["Sí", "No"], englishOptions: ["Yes", "No"], required: true },
      { id: "pension_details", label: "Detalles de la Pensión/Jubilación", englishLabel: "Pension/Retirement Details", type: "textarea",
        showIf: { id: "has_pension", value: "Sí" },
        hint: "Describa la(s) cuenta(s) y cómo se dividirán. Puede requerirse un QDRO.",
        englishHint: "Describe the account(s) and how they'll be divided. A QDRO may be required." },
      { id: "other_assets", label: "Otros bienes a dividir (opcional)", englishLabel: "Other assets to divide (optional)", type: "textarea",
        hint: "Ej: vehículos, cuentas bancarias, inversiones, negocios",
        englishHint: "E.g., vehicles, bank accounts, investments, businesses" },
      { id: "debt_division", label: "¿Cómo se dividirán las deudas? (opcional)", englishLabel: "How will debts be divided? (optional)", type: "textarea" },
    ],
  },
  {
    id: "spousal",
    title: "Manutención Conyugal",
    englishTitle: "Spousal Maintenance",
    subtitle: "También conocida como pensión alimenticia (alimony)",
    englishSubtitle: "Also known as alimony",
    icon: "⚖️",
    fields: [
      { id: "maintenance", label: "¿Alguno de los cónyuges recibirá manutención conyugal?", englishLabel: "Will either spouse receive spousal maintenance?", type: "radio",
        options: ["Sí", "No"], englishOptions: ["Yes", "No"], required: true },
      { id: "maintenance_recipient", label: "¿Quién recibe la manutención?", englishLabel: "Who receives maintenance?", type: "select",
        showIf: { id: "maintenance", value: "Sí" },
        options: ["El Demandante recibe del Demandado", "El Demandado recibe del Demandante"],
        englishOptions: ["Plaintiff receives from Defendant", "Defendant receives from Plaintiff"] },
      { id: "maintenance_amount", label: "Monto mensual ($)", englishLabel: "Monthly amount ($)", type: "number", showIf: { id: "maintenance", value: "Sí" } },
      { id: "maintenance_duration", label: "Duración", englishLabel: "Duration", type: "select",
        showIf: { id: "maintenance", value: "Sí" },
        options: ["1 año", "2 años", "3 años", "5 años", "Hasta nuevo matrimonio o fallecimiento", "Otro"],
        englishOptions: ["1 year", "2 years", "3 years", "5 years", "Until remarriage or death", "Other"] },
    ],
  },
  {
    id: "attorney",
    title: "Representación Legal",
    englishTitle: "Legal Representation",
    subtitle: "Un divorcio no disputado puede presentarse sin abogado — pero si necesita uno, podemos ayudarle a encontrar uno.",
    englishSubtitle: "An uncontested divorce can be filed without an attorney — but if you need one, we can connect you with one.",
    icon: "⚖️",
    fields: [
      { id: "representation", label: "¿Cómo planea presentar su caso?", englishLabel: "How do you plan to file your case?", type: "radio", required: true,
        options: ["Me represento yo mismo/a (Pro Se)", "Contrataré un abogado/a"],
        englishOptions: ["I will represent myself (Pro Se)", "I will file with an attorney"],
        hint: "La mayoría de los divorcios no disputados en Nueva York pueden presentarse sin abogado. Si desea asistencia legal, Claro puede conectarle con un abogado de nuestra red.",
        englishHint: "Most uncontested divorces in New York can be filed without an attorney. If you'd like legal assistance, Claro can connect you with an attorney from our network." },
      { id: "atty_name", label: "Nombre del Abogado/a", englishLabel: "Attorney Name", type: "text",
        showIf: { id: "representation", value: "Contrataré un abogado/a" } },
      { id: "atty_firm", label: "Nombre del Bufete (si aplica)", englishLabel: "Firm Name (if applicable)", type: "text",
        showIf: { id: "representation", value: "Contrataré un abogado/a" } },
      { id: "atty_address", label: "Dirección del Abogado/a", englishLabel: "Attorney Address", type: "text",
        showIf: { id: "representation", value: "Contrataré un abogado/a" } },
      { id: "atty_city_state_zip", label: "Ciudad, Estado, ZIP del Abogado/a", englishLabel: "Attorney City, State, ZIP", type: "text",
        showIf: { id: "representation", value: "Contrataré un abogado/a" } },
      { id: "atty_phone", label: "Teléfono del Abogado/a", englishLabel: "Attorney Phone", type: "tel",
        showIf: { id: "representation", value: "Contrataré un abogado/a" } },
      { id: "atty_fax", label: "Fax del Abogado/a (si aplica)", englishLabel: "Attorney Fax (if applicable)", type: "tel",
        showIf: { id: "representation", value: "Contrataré un abogado/a" } },
      { id: "atty_bar", label: "Número de Registro del Abogado/a (NY)", englishLabel: "Attorney Bar Registration Number (NY)", type: "text",
        showIf: { id: "representation", value: "Contrataré un abogado/a" },
        hint: "Número de registro ante el estado de Nueva York", englishHint: "NY State bar registration number" },
    ],
  },
  {
    id: "misc",
    title: "Detalles Finales",
    englishTitle: "Final Details",
    subtitle: "Cambio de nombre y notas adicionales",
    englishSubtitle: "Name change and additional notes",
    icon: "✏️",
    fields: [
      { id: "name_change", label: "¿Desea recuperar su apellido anterior?", englishLabel: "Would you like to restore your former last name?", type: "radio", required: true,
        options: ["Sí", "No"], englishOptions: ["Yes", "No"] },
      { id: "former_name", label: "Nombre a recuperar", englishLabel: "Former name to restore", type: "text", showIf: { id: "name_change", value: "Sí" } },
      { id: "index_number", label: "Número de Índice del Tribunal (si ya fue asignado)", englishLabel: "Court Index Number (if already assigned)", type: "text",
        hint: "Déjelo en blanco si aún no ha sido asignado", englishHint: "Leave blank if not yet assigned" },
      { id: "notes", label: "Notas adicionales o circunstancias especiales", englishLabel: "Additional notes or special circumstances", type: "textarea" },
    ],
  },
];

// ── Bilingual label helpers ──────────────────────────────────────────────────
const L = (lang, esVal, enVal) => lang === "en" ? (enVal || esVal) : esVal;
const fieldLabel = (f, lang) => L(lang, f.label, f.englishLabel);
const fieldHint = (f, lang) => L(lang, f.hint, f.englishHint);
const sectionTitle = (s, lang) => L(lang, s.title, s.englishTitle);
const sectionSubtitle = (s, lang) => L(lang, s.subtitle, s.englishSubtitle);
const fieldOptions = (f, lang) => lang === "en" && f.englishOptions ? f.englishOptions : f.options;
// canonicalize: when user clicks a localized option, store the canonical (Spanish) value
const toCanonical = (f, displayedValue, lang) => {
  if (lang !== "en" || !f.englishOptions || !f.options) return displayedValue;
  const idx = f.englishOptions.indexOf(displayedValue);
  return idx !== -1 ? f.options[idx] : displayedValue;
};
// reverse: take stored canonical Spanish value and return what to display in current language
const toDisplay = (f, canonicalValue, lang) => {
  if (lang !== "en" || !f.options || !f.englishOptions) return canonicalValue;
  const idx = f.options.indexOf(canonicalValue);
  return idx !== -1 ? f.englishOptions[idx] : canonicalValue;
};

// ── English value translator (for documents) ──────────────────────────────────
function toEnglish(field, value) {
  if (!value || !field.englishOptions || !field.options) return value;
  const idx = field.options.indexOf(value);
  return idx !== -1 && field.englishOptions[idx] ? field.englishOptions[idx] : value;
}

function buildEnglishData(rawData) {
  const eng = { ...rawData };
  SECTIONS.forEach(section =>
    section.fields.forEach(field => {
      if (rawData[field.id] !== undefined) eng[field.id] = toEnglish(field, rawData[field.id]);
    })
  );
  return eng;
}

// ── Document generation (English output — court forms must be in English) ────
function generateDoc(docType, rawData) {
  const d = buildEnglishData(rawData);
  const pName = `${d.p_first||""} ${d.p_middle||""} ${d.p_last||""}`.replace(/\s+/g," ").trim();
  const dName = `${d.d_first||""} ${d.d_middle||""} ${d.d_last||""}`.replace(/\s+/g," ").trim();
  const county = d.p_county || "___________";
  const idxNo = d.index_number || "Index No.: ___________";
  const today = new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
  const fmt = (v) => v ? new Date(v).toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"}) : "___";
  const hr = "─".repeat(60);

  // SSN helpers — blank if user selected No SSN
  const pSSN = d.p_has_ssn === "Yes" ? (d.p_ssn || "___-__-____") : "";
  const dSSN = d.d_has_ssn === "Yes" ? (d.d_ssn || "___-__-____") : "";

  // Marriage location — compose from city, county, state
  // If outside NY, use the free-text county they typed; otherwise use the dropdown value
  const isOutsideNY = d.m_county === "Outside New York" || d.m_county === "Fuera de Nueva York";
  const resolvedCounty = isOutsideNY ? (d.m_county_other || "") : d.m_county;
  const mCountyPart = resolvedCounty ? `, County of ${resolvedCounty}` : "";
  const marriageLocation = `${d.m_city||"___"}${mCountyPart}, ${d.m_state||"___"}`;

  // Attorney block — pro se or represented
  const isProSe = d.representation !== "I will file with an attorney";
  const attyName = isProSe ? `${pName}, Pro Se` : (d.atty_name || "___");
  const attyAddress = isProSe ? `${d.p_address||""}, ${d.p_city||""}, ${d.p_state||"NY"} ${d.p_zip||""}` : `${d.atty_address||""}, ${d.atty_city_state_zip||""}`;
  const attyPhone = isProSe ? (d.p_phone || "___") : (d.atty_phone || "___");
  const attyBar = isProSe ? "" : (d.atty_bar || "___");
  const attyLine = isProSe ? `${pName}\nPlaintiff Pro Se\n${attyAddress}\nTel: ${attyPhone}` : `${attyName}\nAttorney for Plaintiff\n${attyAddress}\nTel: ${attyPhone}${attyBar ? `\nReg. No.: ${attyBar}` : ""}`;

  const header = `SUPREME COURT OF THE STATE OF NEW YORK
COUNTY OF ${county.toUpperCase()}
${hr}
${pName},
                                    Plaintiff,
              -against-                                    ${idxNo}

${dName},
                                    Defendant.
${hr}`;

  if (docType==="summons") return `${header}

SUMMONS WITH NOTICE

TO THE ABOVE-NAMED DEFENDANT:

YOU ARE HEREBY SUMMONED to serve a notice of appearance on the Plaintiff within 20 days after service of this Summons (not counting the day of service), or within 30 days if this Summons is not personally delivered to you within the State of New York.

In case of your failure to appear, judgment will be taken against you by default.

NOTICE: This action seeks to dissolve the marriage between the parties on grounds of Irretrievable Breakdown of the Marriage for at least six months pursuant to Domestic Relations Law §170(7).
${d.name_change==="Yes"&&d.former_name?`\nPlaintiff also seeks restoration of former name: ${d.former_name}.`:""}

Dated: ${today}                    County of ${county}, New York

_______________________________
${attyLine}`;

  if (docType==="complaint") return `${header}

VERIFIED COMPLAINT FOR DIVORCE

Plaintiff ${pName} alleges:

1. PARTIES
   Plaintiff resides at ${d.p_address||"___"}, ${d.p_city||"___"}, New York ${d.p_zip||"___"}.
   Defendant resides at ${d.d_address||"___"}, ${d.d_city||"___"}, ${d.d_state||"___"} ${d.d_zip||"___"}.

2. JURISDICTION
   Plaintiff has resided in New York for ${d.ny_resident_years||"2+ years"}, satisfying DRL §230.

3. MARRIAGE
   The parties were married on ${fmt(d.m_date)} in ${marriageLocation} (${d.m_type||"civil"} ceremony).

4. SEPARATION
   The parties have lived separate and apart since ${fmt(d.sep_date)}.

5. GROUNDS
   The marriage has broken down irretrievably for at least six months pursuant to DRL §170(7).

6. CHILDREN
   ${d.has_children==="Yes"
     ?`Minor children: ${[d.child1_name,d.child2_name,d.child3_name].filter(Boolean).join("; ")}.`
     :"There are no minor children of this marriage."}

7. RELIEF REQUESTED
   a. Judgment of absolute divorce dissolving the marriage;
   ${d.name_change==="Yes"&&d.former_name?`b. Restoration of Plaintiff's former name: ${d.former_name};`:""}
   ${d.has_children==="Yes"?"c. Custody and child support per Settlement Agreement;":""}
   d. Such other relief as the Court deems just.

Dated: ${today}

_______________________________
${attyLine}`;

  if (docType==="affidavit") return `${header}

AFFIDAVIT OF PLAINTIFF

STATE OF NEW YORK  )
                   ) ss.:
COUNTY OF ${county.toUpperCase()} )

${pName}, being duly sworn, deposes and says:

1. I am the Plaintiff in this action.
2. I was married to ${dName} on ${fmt(d.m_date)} in ${marriageLocation}.
3. I am a resident of ${county} County, New York, and have resided in New York for ${d.ny_resident_years||"2+ years"}.
4. The marriage has broken down irretrievably for at least six months. We have lived separate and apart since ${fmt(d.sep_date)}.
5. ${d.has_children==="Yes"
     ?`Minor children of this marriage: ${[d.child1_name,d.child2_name,d.child3_name].filter(Boolean).join(", ")}.`
     :"There are no minor children born of this marriage."}
6. All economic issues have been resolved by a written Settlement Agreement annexed hereto.
7. No other matrimonial action is pending in any court.

WHEREFORE, I respectfully request a Judgment of Divorce be granted.

_______________________________        Sworn before me this
${pName}                               _____ day of __________, 20____

                                       _______________________________
                                       Notary Public`;

  if (docType==="settlement") return `${header}

STIPULATION OF SETTLEMENT AND SEPARATION AGREEMENT

Entered into on ${today} between:
PLAINTIFF: ${pName}, ${d.p_address||"___"}, ${d.p_city||"___"}, NY ${d.p_zip||"___"}
DEFENDANT: ${dName}, ${d.d_address||"___"}, ${d.d_city||"___"}, ${d.d_state||"___"} ${d.d_zip||"___"}

Married on ${fmt(d.m_date)}. The parties agree to resolve all matters as follows:

ARTICLE I — CUSTODY
${d.has_children==="Yes"
  ?`1.1 Children: ${[d.child1_name,d.child2_name,d.child3_name].filter(Boolean).join("; ")}.
1.2 Custody: ${d.custody||"To be determined"}.
1.3 Primary residence with: ${d.primary_residence||"___"}.`
  :"Not applicable — no minor children."}

ARTICLE II — CHILD SUPPORT
${d.has_children==="Yes"
  ?`2.1 ${d.support_payer||"___"} pays child support${d.support_amount?` of $${d.support_amount}/month`:" per NY CSSA formula"}.
2.2 Health insurance maintained by: ${d.health_insurance||"___"}.`
  :"Not applicable — no minor children."}

ARTICLE III — SPOUSAL MAINTENANCE
${d.maintenance==="Yes"
  ?`3.1 ${d.maintenance_recipient||"___"} shall pay $${d.maintenance_amount||"___"}/month.
3.2 Duration: ${d.maintenance_duration||"___"}. Terminates upon remarriage or death.`
  :"3.1 Neither party shall pay spousal maintenance. All claims are waived."}

ARTICLE IV — REAL PROPERTY
${d.has_real_estate==="Yes"
  ?`4.1 Property at ${d.real_estate_address||"___"}.
4.2 Acquired: ${d.real_estate_when||"___"}.
4.3 Titled in name of: ${d.real_estate_titled||"___"}.
4.4 Disposition: ${d.real_estate_disposition||"___"}.`
  :"4.1 No real property to divide."}

ARTICLE V — RETIREMENT ACCOUNTS
${d.has_pension==="Yes"
  ?`5.1 Retirement assets: ${d.pension_details||"___"}. A QDRO may be required.`
  :"5.1 No retirement accounts subject to division."}

ARTICLE VI — OTHER ASSETS & DEBTS
${d.other_assets?`6.1 Other assets: ${d.other_assets}`:"6.1 All other property divided to mutual satisfaction."}
${d.debt_division?`6.2 Debts: ${d.debt_division}`:"6.2 Each party responsible for debts in their own name."}

ARTICLE VII — GENERAL
7.1 Each party had opportunity to consult independent counsel.
7.2 This Agreement is entire understanding of the parties.
7.3 Incorporated but not merged into any Judgment of Divorce.

_______________________________        _______________________________
${pName}, Plaintiff                    ${dName}, Defendant

Notary: ________________________       Notary: ________________________`;

  if (docType==="childsupport") {
    const pI=parseFloat(d.p_income)||0, dI=parseFloat(d.d_income)||0, comb=pI+dI;
    const n=parseInt(d.num_children)||1;
    const rate={1:0.17,2:0.25,3:0.29,4:0.31,5:0.35}[Math.min(n,5)]||0.35;
    const basic=comb*rate, pS=comb>0?(pI/comb)*basic:0, dS=comb>0?(dI/comb)*basic:0;
    return `${header}

CHILD SUPPORT WORKSHEET (NY CSSA — DRL §240(1-b))

INCOME
  Plaintiff gross income:    $${pI.toLocaleString()}/year  ($${(pI/12).toFixed(2)}/month)
  Defendant gross income:    $${dI.toLocaleString()}/year  ($${(dI/12).toFixed(2)}/month)
  Combined income:           $${comb.toLocaleString()}/year

CALCULATION
  Children: ${n}   |   CSSA Rate: ${(rate*100).toFixed(0)}%   |   Basic Obligation: $${basic.toFixed(2)}/year

PRO-RATA SHARES
  Plaintiff (${comb>0?((pI/comb)*100).toFixed(1):0}%):  $${(pS/12).toFixed(2)}/month
  Defendant (${comb>0?((dI/comb)*100).toFixed(1):0}%):  $${(dS/12).toFixed(2)}/month

ORDER
  Paying parent: ${d.support_payer||"___"}
  ${d.support_amount?`Agreed amount: $${d.support_amount}/month (deviation from CSSA by mutual agreement)`:`CSSA calculated: $${(d.primary_residence==="Plaintiff"?dS:pS).toFixed(2)}/month`}
  Health insurance: ${d.health_insurance||"___"}

Prepared: ${today}`;
  }

  if (docType==="qdro") return `${header}

QUALIFIED DOMESTIC RELATIONS ORDER (QDRO)

Pursuant to Stipulation of Settlement dated ${today}.

PLAN PARTICIPANT: ${pName}
ALTERNATE PAYEE:  ${dName}

PLAN DETAILS:
${d.pension_details||"Plan name and account details to be completed upon receipt of plan information."}

THIS ORDER PROVIDES:
1. The Alternate Payee is assigned a marital share of the Plan Participant's benefits per the Settlement Agreement.
2. Division amount: [To be completed with plan-specific language — obtain from plan administrator].
3. This constitutes a QDRO under IRC §414(p) and ERISA §206(d).
4. The Plan Administrator shall pay benefits directly to the Alternate Payee per this Order.
5. This Order does not require benefits not otherwise provided under the Plan.

IMPORTANT: Obtain plan-specific QDRO language from the plan administrator before submitting.

SO ORDERED:
_______________________________
Justice, Supreme Court, ${county} County     Date: _______________`;

  if (docType==="noteofissue") return `${header}

NOTE OF ISSUE — MATRIMONIAL ACTION

Plaintiff: ${pName}   |   Defendant: ${dName}   |   County: ${county}

This case is certified ready for submission for a Judgment of Divorce (uncontested).

CHECKLIST:
☑  Summons with Notice served
☑  Verified Complaint filed
☑  Affidavit of Plaintiff executed
☑  Stipulation of Settlement signed by both parties
${d.has_children==="Yes"?"☑  Child Support Worksheet completed":"☐  Child Support Worksheet (N/A)"}
${d.has_pension==="Yes"?"☑  QDRO prepared":"☐  QDRO (N/A)"}
☑  Financial disclosure completed

RELIEF: Absolute Divorce pursuant to DRL §170(7).
${d.name_change==="Yes"&&d.former_name?`Name restoration: ${d.former_name}`:""}

Dated: ${today}

_______________________________
${attyLine}`;

  return "";
}

// ── Documents list ────────────────────────────────────────────────────────────
const DOCS = [
  { id:"summons",      label:"Citatorio con Aviso",      labelEn:"Summons with Notice",      desc:"Aviso formal al cónyuge de la demanda",                  descEn:"Formal notice of the action to the spouse" },
  { id:"complaint",    label:"Demanda Verificada",        labelEn:"Verified Complaint",        desc:"Motivos y hechos del divorcio",                          descEn:"Grounds and facts of the divorce" },
  { id:"affidavit",    label:"Declaración Jurada",        labelEn:"Affidavit of Plaintiff",    desc:"Declaración bajo juramento del demandante",              descEn:"Sworn statement by the plaintiff" },
  { id:"settlement",   label:"Acuerdo de Separación",     labelEn:"Stipulation of Settlement", desc:"Acuerdo sobre todos los asuntos matrimoniales",          descEn:"Agreement on all marital matters" },
  { id:"childsupport", label:"Hoja de Manutención",       labelEn:"Child Support Worksheet",   desc:"Cálculo NY CSSA (si hay hijos)",                          descEn:"NY CSSA calculation (if children)" },
  { id:"qdro",         label:"Orden QDRO",                labelEn:"QDRO",                      desc:"División de jubilación (si aplica)",                      descEn:"Retirement account division (if applicable)" },
  { id:"noteofissue",  label:"Nota de Asunto",            labelEn:"Note of Issue",             desc:"Certifica que el caso está listo",                        descEn:"Certifies the case is ready" },
];

// ── UI string translations ───────────────────────────────────────────────────
const UI = {
  // Welcome screen
  welcomeTitle:        { es: "Divorcio No Disputado en Nueva York", en: "New York Uncontested Divorce" },
  welcomeIntro:        { es: "Responda las preguntas en el idioma que prefiera. Generamos todos los documentos legales en inglés, listos para presentar ante el tribunal.",
                          en: "Answer the questions in the language you prefer. We generate all court documents in English, ready to file." },
  cardDocsTitle:       { es: "📋 Documentos generados", en: "📋 Documents generated" },
  cardLangTitle:       { es: "🌐 Cuestionario Bilingüe", en: "🌐 Bilingual Questionnaire" },
  cardLangBody:        { es: "Las preguntas y explicaciones están disponibles en español o inglés. Cambie el idioma en cualquier momento.",
                          en: "Questions and explanations are available in Spanish or English. Switch languages at any time." },
  cardEnDocsTitle:     { es: "📄 Documentos en Inglés", en: "📄 Documents in English" },
  cardEnDocsBody:      { es: "Los formularios legales se generan en inglés, tal como lo requiere el tribunal de Nueva York.",
                          en: "Court forms are generated in English, as required by the New York court." },
  cardSavedTitle:      { es: "💾 Progreso guardado", en: "💾 Progress saved" },
  cardSavedBody:       { es: "Sus respuestas se guardan durante la sesión. Puede navegar entre secciones libremente.",
                          en: "Your answers are saved during the session. You can navigate between sections freely." },
  legalNotice:         { es: "⚠️ Aviso Legal: Claro Legal genera borradores de documentos solo para fines informativos. No reemplaza el consejo de un abogado licenciado. Revise todos los documentos con un profesional antes de presentarlos ante el tribunal.",
                          en: "⚠️ Legal Notice: Claro Legal generates draft documents for informational purposes only. It does not replace the advice of a licensed attorney. Review all documents with a professional before filing them with the court." },
  legalNoticeBold:     { es: "Aviso Legal:", en: "Legal Notice:" },
  startBtn:            { es: "Comenzar Cuestionario →", en: "Start Questionnaire →" },

  // Section navigation
  stepLabel:           { es: "Paso", en: "Step" },
  ofLabel:             { es: "de", en: "of" },
  homeBtn:             { es: "← Inicio", en: "← Home" },
  backBtn:             { es: "← Atrás", en: "← Back" },
  continueBtn:         { es: "Continuar →", en: "Continue →" },
  reviewBtn:           { es: "Revisar →", en: "Review →" },
  selectPlaceholder:   { es: "— Seleccione —", en: "— Select —" },

  // Review screen
  reviewTopBar:        { es: "Revisión Final", en: "Final Review" },
  reviewTitle:         { es: "Revise Su Información", en: "Review Your Information" },
  reviewSubtitle:      { es: "Confirme los datos antes de generar sus documentos en inglés.",
                          en: "Confirm the information before generating your documents in English." },
  rev_plaintiff:       { es: "Demandante", en: "Plaintiff" },
  rev_defendant:       { es: "Demandado/a", en: "Defendant" },
  rev_county:          { es: "Condado", en: "County" },
  rev_marriage_date:   { es: "Fecha de Matrimonio", en: "Date of Marriage" },
  rev_separation_date: { es: "Fecha de Separación", en: "Date of Separation" },
  rev_minor_children:  { es: "Hijos Menores", en: "Minor Children" },
  rev_real_estate:     { es: "Bienes Raíces", en: "Real Estate" },
  rev_pension:         { es: "Pensión/Jubilación", en: "Pension/Retirement" },
  rev_maintenance:     { es: "Manutención Conyugal", en: "Spousal Maintenance" },
  rev_name_restore:    { es: "Recuperar Nombre", en: "Restore Name" },
  generateBtn:         { es: "Generar Documentos →", en: "Generate Documents →" },

  // Documents screen
  docsReady:           { es: "✓ Documentos Listos", en: "✓ Documents Ready" },
  docsTitle:           { es: "Sus Documentos Están Listos", en: "Your Documents Are Ready" },
  docsHint:            { es: "Haga clic para descargar. Abra en su navegador → Archivo → Imprimir → Guardar como PDF para obtener el PDF listo para el tribunal.",
                          en: "Click to download. Open in your browser → File → Print → Save as PDF to get a court-ready PDF." },
  notApplicable:       { es: "No aplica", en: "Not applicable" },
  downloadLabel:       { es: "↓ Descargar", en: "↓ Download" },
  downloadAllBtn:      { es: "↓ Descargar Todos los Documentos", en: "↓ Download All Documents" },
  nextStepsBold:       { es: "Próximos pasos:", en: "Next steps:" },
  nextSteps:           { es: "Presente los documentos en la Corte Suprema del Condado de",
                          en: "File the documents with the Supreme Court of" },
  nextStepsSuffix:     { es: ". La tarifa de presentación es $335. Entregue el Citatorio a su cónyuge y presente prueba de notificación. Los documentos deben estar firmados ante un notario antes de presentarlos.",
                          en: " County. The filing fee is $335. Serve the Summons on your spouse and file proof of service. Documents must be signed before a notary before filing." },
  yourCounty:          { es: "su condado", en: "your county" },
  backToReview:        { es: "← Volver a Revisión", en: "← Back to Review" },

  // Tagline
  tagline:             { es: "A tu lado en cada trámite.", en: "By your side for every form." },

  // Document download wrapper
  docDraftBanner:      { es: "BORRADOR / DRAFT", en: "DRAFT" },
  docDisclaimer:       { es: "Documento generado por Claro Legal. Solo es un borrador. Revise con un abogado antes de presentar.",
                          en: "Document generated by Claro Legal. Draft only. Review with an attorney before filing." },
};
const t = (key, lang) => UI[key] ? UI[key][lang] : key;

// ── Styles ────────────────────────────────────────────────────────────────────
const navy="#1a1a2e", cream="#f5f3ef", sand="#e0ddd8", muted="#889";
const base = { fontFamily:"'Palatino Linotype','Book Antiqua',Palatino,serif", color:navy };
const card = { background:"#fff", borderRadius:"2px", border:`1px solid ${sand}`, padding:"40px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" };
const btnP = { background:navy, color:"#fff", border:"none", padding:"12px 32px", borderRadius:"2px", fontSize:"13px", cursor:"pointer", letterSpacing:"0.06em", fontFamily:"inherit", textTransform:"uppercase" };
const btnS = { background:"transparent", color:"#556", border:`1px solid ${sand}`, padding:"12px 24px", borderRadius:"2px", fontSize:"13px", cursor:"pointer", fontFamily:"inherit" };
const inp  = { width:"100%", padding:"10px 14px", border:`1px solid ${sand}`, borderRadius:"2px", fontSize:"15px", fontFamily:"inherit", background:"#fafaf8", outline:"none", boxSizing:"border-box" };

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem("claro_lang") || "es"; } catch { return "es"; }
  });
  useEffect(() => { try { localStorage.setItem("claro_lang", lang); } catch {} }, [lang]);

  // ── Phase 3 — Supabase save/load ──────────────────────────────────────────
  const [loaded, setLoaded] = useState(false);
  const [userId, setUserId] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error
  const saveTimerRef = useRef(null);
  const lastSavedRef = useRef("");

  // Initial load: fetch user + their saved row (if any)
  useEffect(() => {
    let cancelled = false;
    async function init() {
      if (!supabase) { setLoaded(true); return; }
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (cancelled) return;
        const user = userData && userData.user;
        if (!user) { setLoaded(true); return; }
        setUserId(user.id);
        setUserEmail(user.email || "");
        const { data: row, error } = await supabase
          .from("form_responses")
          .select("responses, tier, status")
          .eq("user_id", user.id)
          .maybeSingle();
        if (cancelled) return;
        if (error) { console.error("Load failed:", error); setLoaded(true); return; }
        if (row && row.responses) {
          const r = row.responses;
          if (r._step !== undefined) setStep(r._step);
          const { _step, ...formData } = r;
          setData(formData);
          lastSavedRef.current = JSON.stringify({ data: formData, step: r._step ?? 0 });
        }
        setLoaded(true);
      } catch (err) {
        console.error("Init error:", err);
        if (!cancelled) setLoaded(true);
      }
    }
    init();
    return () => { cancelled = true; };
  }, []);

  // Debounced save: write to Supabase 800ms after last change
  useEffect(() => {
    if (!loaded || !userId || !supabase) return;
    const snapshot = JSON.stringify({ data, step });
    if (snapshot === lastSavedRef.current) return; // nothing changed since last save
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveStatus("saving");
    saveTimerRef.current = setTimeout(async () => {
      try {
        const { error } = await supabase
          .from("form_responses")
          .upsert({
            user_id: userId,
            responses: { ...data, _step: step },
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id" });
        if (error) {
          console.error("Save failed:", error);
          setSaveStatus("error");
        } else {
          lastSavedRef.current = snapshot;
          setSaveStatus("saved");
          setTimeout(() => setSaveStatus(s => s === "saved" ? "idle" : s), 1500);
        }
      } catch (err) {
        console.error("Save threw:", err);
        setSaveStatus("error");
      }
    }, 800);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [data, step, loaded, userId]);

  async function handleLogout() {
    try { await supabase.auth.signOut(); } catch (e) { console.error(e); }
    window.location.reload();
  }

  const total = SECTIONS.length;
  const update = (id, val) => setData(p => ({ ...p, [id]: val }));
  const visible = (f) => !f.showIf || data[f.showIf.id] === f.showIf.value;
  const progress = step === 0 ? 0 : step > total ? 100 : Math.round((step / (total + 1)) * 100);

  // Show loading spinner until initial Supabase fetch completes
  if (!loaded) {
    return (
      <div style={{minHeight:"100vh",background:cream,...base,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <div style={{textAlign:"center",color:navy}}>
          <div style={{fontSize:"32px",marginBottom:"12px"}}>⚖️</div>
          <div style={{fontSize:"14px",color:muted,fontStyle:"italic"}}>{lang==="en" ? "Loading your saved progress…" : "Cargando tu progreso guardado…"}</div>
        </div>
      </div>
    );
  }

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError]     = useState([]);

  async function downloadAll() {
    setGenerating(true);
    setGenError([]);
    try {
      const failed = await generateAllDocuments(data);
      if (failed.length > 0) setGenError(failed);
    } catch (err) {
      console.error("Document generation failed:", err);
      setGenError(["Unexpected error — please try again"]);
    } finally {
      setGenerating(false);
    }
  }

  // Language toggle button — appears in TopBar
  const LangToggle = () => (
    <div style={{display:"flex",gap:"4px",alignItems:"center",background:"rgba(255,255,255,0.08)",borderRadius:"2px",padding:"3px"}}>
      {["es","en"].map(code => (
        <button
          key={code}
          onClick={() => setLang(code)}
          style={{
            background: lang===code ? cream : "transparent",
            color: lang===code ? navy : cream,
            border:"none",
            padding:"5px 10px",
            borderRadius:"2px",
            fontSize:"11px",
            fontFamily:"inherit",
            fontWeight: lang===code ? "700" : "400",
            cursor:"pointer",
            letterSpacing:"0.08em",
            textTransform:"uppercase",
          }}>
          {code === "es" ? "ES" : "EN"}
        </button>
      ))}
    </div>
  );

  const SaveIndicator = () => {
    if (!userId) return null;
    const labels = {
      saving: lang==="en" ? "Saving…" : "Guardando…",
      saved: lang==="en" ? "✓ Saved" : "✓ Guardado",
      error: lang==="en" ? "⚠ Save failed" : "⚠ Error al guardar",
      idle: "",
    };
    const colors = { saving: "#c8a882", saved: "#88bb88", error: "#cc6666", idle: "transparent" };
    if (saveStatus === "idle") return null;
    return (
      <div style={{fontSize:"11px",color:colors[saveStatus],letterSpacing:"0.03em",fontStyle:"italic",minWidth:"70px",textAlign:"right"}}>
        {labels[saveStatus]}
      </div>
    );
  };

  const LogoutButton = () => {
    if (!userId) return null;
    return (
      <button
        onClick={handleLogout}
        title={userEmail}
        style={{
          background:"rgba(255,255,255,0.08)",
          color:cream,
          border:"1px solid rgba(255,255,255,0.2)",
          padding:"5px 10px",
          borderRadius:"2px",
          fontSize:"11px",
          fontFamily:"inherit",
          cursor:"pointer",
          letterSpacing:"0.05em",
          textTransform:"uppercase",
        }}>
        {lang==="en" ? "Sign out" : "Salir"}
      </button>
    );
  };

  const TopBar = ({right}) => (
    <div style={{background:navy,padding:"0 32px",display:"flex",alignItems:"center",justifyContent:"space-between",height:"68px"}}>
      <div style={{display:"flex",flexDirection:"column",justifyContent:"center"}}>
        <span style={{color:cream,fontSize:"20px",fontWeight:"bold",letterSpacing:"0.05em",lineHeight:"1.2"}}>Claro Legal</span>
        <span style={{color:"#c8a882",fontSize:"11px",fontStyle:"italic",letterSpacing:"0.04em",lineHeight:"1.2"}}>
          {lang==="en" ? "By your side for every form." : "A tu lado en cada trámite."}
        </span>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:"14px"}}>
        <SaveIndicator/>
        {right && <div style={{color:"#aab",fontSize:"13px"}}>{right}</div>}
        <LangToggle/>
        <LogoutButton/>
      </div>
    </div>
  );

  const ProgressBar = () => (
    <div style={{height:"3px",background:"#ddd",borderRadius:"2px",marginBottom:"28px"}}>
      <div style={{height:"100%",width:`${progress}%`,background:navy,borderRadius:"2px",transition:"width 0.4s ease"}}/>
    </div>
  );

  // ── Welcome ─────────────────────────────────────────────────────────────────
  if (step===0) return (
    <div style={{minHeight:"100vh",background:cream,...base}}>
      <TopBar/>
      <div style={{maxWidth:"780px",margin:"0 auto",padding:"48px 24px"}}>
        <div style={{textAlign:"center",marginBottom:"40px"}}>
          <div style={{fontSize:"48px",marginBottom:"16px"}}>⚖️</div>
          <h1 style={{fontSize:"34px",fontWeight:"normal",letterSpacing:"-0.02em",marginBottom:"8px"}}>
            {t("welcomeTitle", lang)}
          </h1>
          <p style={{fontSize:"18px",color:"#c8a882",fontStyle:"italic",marginBottom:"12px",letterSpacing:"0.02em"}}>
            By your side for every form. · <span style={{color:"#a08060"}}>A tu lado en cada trámite.</span>
          </p>
          <p style={{fontSize:"15px",color:"#667",maxWidth:"520px",margin:"0 auto",lineHeight:"1.8"}}>
            {t("welcomeIntro", lang)}
          </p>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px",marginBottom:"28px"}}>
          <div style={{...card,padding:"24px"}}>
            <div style={{fontSize:"12px",fontWeight:"700",letterSpacing:"0.05em",textTransform:"uppercase",marginBottom:"14px",color:navy}}>{t("cardDocsTitle", lang)}</div>
            {DOCS.map(d=>(
              <div key={d.id} style={{display:"flex",gap:"8px",padding:"5px 0",borderBottom:"1px solid #f0ede8",fontSize:"13px"}}>
                <span style={{color:"#88aabb",flexShrink:0}}>✓</span>
                <span><strong>{lang==="en" ? d.labelEn : d.label}</strong><br/><span style={{color:muted,fontSize:"11px",fontStyle:"italic"}}>{lang==="en" ? d.label : d.labelEn}</span></span>
              </div>
            ))}
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:"16px"}}>
            <div style={{...card,padding:"20px",borderLeft:`3px solid #88aabb`}}>
              <div style={{fontSize:"13px",fontWeight:"700",marginBottom:"8px"}}>{t("cardLangTitle", lang)}</div>
              <div style={{fontSize:"13px",color:muted,lineHeight:"1.6"}}>{t("cardLangBody", lang)}</div>
            </div>
            <div style={{...card,padding:"20px",borderLeft:`3px solid #88bb88`}}>
              <div style={{fontSize:"13px",fontWeight:"700",marginBottom:"8px"}}>{t("cardEnDocsTitle", lang)}</div>
              <div style={{fontSize:"13px",color:muted,lineHeight:"1.6"}}>{t("cardEnDocsBody", lang)}</div>
            </div>
            <div style={{...card,padding:"20px",borderLeft:`3px solid ${navy}`}}>
              <div style={{fontSize:"13px",fontWeight:"700",marginBottom:"8px"}}>{t("cardSavedTitle", lang)}</div>
              <div style={{fontSize:"13px",color:muted,lineHeight:"1.6"}}>{t("cardSavedBody", lang)}</div>
            </div>
          </div>
        </div>

        <div style={{background:"#fff8e8",border:"1px solid #e8d8a0",borderRadius:"2px",padding:"16px",fontSize:"13px",color:"#776644",marginBottom:"28px"}}>
          {t("legalNotice", lang)}
        </div>

        <div style={{textAlign:"center"}}>
          <button style={{...btnP,fontSize:"15px",padding:"16px 56px"}} onClick={()=>setStep(1)}>
            {t("startBtn", lang)}
          </button>
        </div>
      </div>
    </div>
  );

  // ── Review ──────────────────────────────────────────────────────────────────
  if (step===total+1) return (
    <div style={{minHeight:"100vh",background:cream,...base}}>
      <TopBar right={t("reviewTopBar", lang)}/>
      <div style={{maxWidth:"780px",margin:"0 auto",padding:"40px 24px"}}>
        <ProgressBar/>
        <div style={card}>
          <h2 style={{fontSize:"24px",fontWeight:"normal",marginBottom:"4px"}}>{t("reviewTitle", lang)}</h2>
          <p style={{fontSize:"14px",color:muted,marginBottom:"28px",fontStyle:"italic"}}>{t("reviewSubtitle", lang)}</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px 24px",marginBottom:"32px"}}>
            {[
              [t("rev_plaintiff", lang), `${data.p_first||""} ${data.p_last||""}`.trim()||"—"],
              [t("rev_defendant", lang), `${data.d_first||""} ${data.d_last||""}`.trim()||"—"],
              [t("rev_county", lang), data.p_county||"—"],
              [t("rev_marriage_date", lang), data.m_date?new Date(data.m_date).toLocaleDateString(lang==="en"?"en-US":"es-US"):"—"],
              [t("rev_separation_date", lang), data.sep_date?new Date(data.sep_date).toLocaleDateString(lang==="en"?"en-US":"es-US"):"—"],
              [t("rev_minor_children", lang), data.has_children ? toDisplay({options:["Sí","No"],englishOptions:["Yes","No"]}, data.has_children, lang) : "—"],
              [t("rev_real_estate", lang), data.has_real_estate ? toDisplay({options:["Sí","No"],englishOptions:["Yes","No"]}, data.has_real_estate, lang) : "—"],
              [t("rev_pension", lang), data.has_pension ? toDisplay({options:["Sí","No"],englishOptions:["Yes","No"]}, data.has_pension, lang) : "—"],
              [t("rev_maintenance", lang), data.maintenance ? toDisplay({options:["Sí","No"],englishOptions:["Yes","No"]}, data.maintenance, lang) : "—"],
              [t("rev_name_restore", lang), data.name_change==="Sí"?(data.former_name||(lang==="en"?"Yes":"Sí")):(lang==="en"?"No":"No")],
            ].map(([k,v])=>(
              <div key={k} style={{borderBottom:"1px solid #eee",padding:"8px 0"}}>
                <div style={{fontSize:"11px",color:muted,textTransform:"uppercase",letterSpacing:"0.05em"}}>{k}</div>
                <div style={{fontSize:"14px"}}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <button style={btnS} onClick={()=>setStep(total)}>{t("backBtn", lang)}</button>
            <button style={btnP} onClick={()=>setStep(total+2)}>{t("generateBtn", lang)}</button>
          </div>
        </div>
      </div>
    </div>
  );

  // ── Documents ───────────────────────────────────────────────────────────────
  if (step===total+2) {
    const eng = buildEnglishData(data);
    return (
      <div style={{minHeight:"100vh",background:cream,...base}}>
        <TopBar right={<span style={{color:"#88bb88"}}>{t("docsReady", lang)}</span>}/>
        <div style={{maxWidth:"780px",margin:"0 auto",padding:"40px 24px"}}>
          <div style={card}>
            <div style={{textAlign:"center",marginBottom:"28px"}}>
              <div style={{fontSize:"40px",marginBottom:"10px"}}>📄</div>
              <h2 style={{fontSize:"24px",fontWeight:"normal",marginBottom:"6px"}}>{t("docsTitle", lang)}</h2>
              <p style={{color:muted,fontStyle:"italic",fontSize:"13px"}}>
                {t("docsHint", lang)}
              </p>
            </div>
            {/* Document list — read only, no individual clicks */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"24px"}}>
              {DOCS.map(doc=>(
                <div key={doc.id} style={{border:`1px solid ${sand}`,borderRadius:"2px",padding:"16px",background:"#fafaf8"}}>
                  <div style={{fontSize:"14px",fontWeight:"600",marginBottom:"2px"}}>{lang==="en" ? doc.labelEn : doc.label}</div>
                  <div style={{fontSize:"11px",color:"#88aabb",fontStyle:"italic",marginBottom:"4px"}}>{lang==="en" ? doc.label : doc.labelEn}</div>
                  <div style={{fontSize:"12px",color:muted}}>{lang==="en" ? doc.descEn : doc.desc}</div>
                </div>
              ))}
            </div>

            {/* Error list if any templates failed */}
            {genError.length > 0 && (
              <div style={{background:"#fff0f0",border:"1px solid #ffaaaa",borderRadius:"2px",padding:"12px",marginBottom:"16px",fontSize:"13px",color:"#aa3333"}}>
                {lang==="en" ? "Some documents could not be generated:" : "Algunos documentos no pudieron generarse:"}<br/>
                {genError.map(e=><div key={e}>• {e}</div>)}
              </div>
            )}

            <div style={{textAlign:"center",marginBottom:"24px"}}>
              <button
                style={{...btnP, padding:"14px 40px", opacity: generating ? 0.7 : 1, cursor: generating ? "wait" : "pointer"}}
                onClick={downloadAll}
                disabled={generating}>
                {generating
                  ? (lang==="en" ? "⏳ Generating documents…" : "⏳ Generando documentos…")
                  : t("downloadAllBtn", lang)}
              </button>
              <div style={{fontSize:"11px",color:muted,marginTop:"8px",fontStyle:"italic"}}>
                {lang==="en"
                  ? "All 13 court forms will download as a single ZIP file"
                  : "Los 13 formularios del tribunal se descargarán como un solo archivo ZIP"}
              </div>
            </div>
            <div style={{background:"#f8f5f0",border:"1px solid #e8e0d0",borderRadius:"2px",padding:"16px",fontSize:"13px",color:"#665544",marginBottom:"16px"}}>
              <strong>{t("nextStepsBold", lang)}</strong> {t("nextSteps", lang)} <strong>{data.p_county||t("yourCounty", lang)}</strong>{t("nextStepsSuffix", lang)}
            </div>
            <div style={{textAlign:"center"}}>
              <button style={btnS} onClick={()=>setStep(total+1)}>{t("backToReview", lang)}</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Questionnaire sections ──────────────────────────────────────────────────
  const section = SECTIONS[step-1];
  const fields = section.fields.filter(f=>visible(f));

  return (
    <div style={{minHeight:"100vh",background:cream,...base}}>
      <TopBar right={`${t("stepLabel", lang)} ${step} ${t("ofLabel", lang)} ${total}`}/>
      <div style={{maxWidth:"780px",margin:"0 auto",padding:"40px 24px"}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:"12px",color:muted,marginBottom:"6px"}}>
          <span>{section.icon} {sectionTitle(section, lang)}</span><span>{progress}%</span>
        </div>
        <ProgressBar/>
        <div style={{display:"flex",gap:"6px",marginBottom:"24px"}}>
          {SECTIONS.map((s,i)=>(
            <div key={i} title={sectionTitle(s, lang)}
              style={{width:"8px",height:"8px",borderRadius:"50%",cursor:"pointer",background:i+1===step?navy:i+1<step?"#88aabb":"#ddd",transition:"background 0.2s"}}
              onClick={()=>setStep(i+1)}/>
          ))}
        </div>

        <div style={card}>
          <h2 style={{fontSize:"24px",fontWeight:"normal",marginBottom:"4px"}}>{section.icon} {sectionTitle(section, lang)}</h2>
          <p style={{fontSize:"14px",color:muted,marginBottom:"32px",fontStyle:"italic"}}>{sectionSubtitle(section, lang)}</p>

          {fields.map(field=>{
            const displayedOptions = fieldOptions(field, lang);
            const storedValue = data[field.id] || "";
            const displayedValue = toDisplay(field, storedValue, lang);
            const onSelectChange = (newDisplayedValue) => update(field.id, toCanonical(field, newDisplayedValue, lang));
            const hint = fieldHint(field, lang);
            return (
              <div key={field.id} style={{marginBottom:"20px"}}>
                <label style={{display:"block",fontSize:"12px",fontWeight:"600",marginBottom:"6px",color:"#334",letterSpacing:"0.04em",textTransform:"uppercase"}}>
                  {fieldLabel(field, lang)}{field.required&&<span style={{color:"#c44"}}> *</span>}
                </label>

                {field.type==="select"&&(
                  <select style={{...inp,appearance:"none",cursor:"pointer"}} value={displayedValue} onChange={e=>onSelectChange(e.target.value)}>
                    <option value="">{t("selectPlaceholder", lang)}</option>
                    {displayedOptions.map(o=><option key={o} value={o}>{o}</option>)}
                  </select>
                )}
                {field.type==="radio"&&(
                  <div style={{display:"flex",gap:"20px",flexWrap:"wrap"}}>
                    {displayedOptions.map(o=>(
                      <label key={o} style={{display:"flex",alignItems:"center",gap:"6px",cursor:"pointer",fontSize:"15px"}}>
                        <input type="radio" name={field.id} value={o} checked={displayedValue===o} onChange={()=>onSelectChange(o)}/>
                        {o}
                      </label>
                    ))}
                  </div>
                )}
                {field.type==="textarea"&&(
                  <textarea style={{...inp,minHeight:"80px",resize:"vertical"}} value={data[field.id]||""} onChange={e=>update(field.id,e.target.value)} placeholder={hint||""}/>
                )}
                {["text","number","date","tel","email"].includes(field.type)&&(
                  <input type={field.type} style={inp} value={data[field.id]||field.defaultValue||""} onChange={e=>update(field.id,e.target.value)} placeholder={hint||""}/>
                )}
                {hint&&field.type!=="textarea"&&(
                  <div style={{fontSize:"11px",color:"#99a",marginTop:"4px",fontStyle:"italic"}}>{hint}</div>
                )}
              </div>
            );
          })}

          <div style={{display:"flex",justifyContent:"space-between",marginTop:"32px"}}>
            <button style={btnS} onClick={()=>setStep(Math.max(0,step-1))}>
              {step===1 ? t("homeBtn", lang) : t("backBtn", lang)}
            </button>
            <button style={btnP} onClick={()=>setStep(step<total?step+1:total+1)}>
              {step===total ? t("reviewBtn", lang) : t("continueBtn", lang)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
