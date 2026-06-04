import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { saveAs } from "file-saver";
import JSZip from "jszip";

// ── Template files served from /public/templates/ ────────────────────────────
const TEMPLATES = [
  { file: "UD-1_Summons_with_Notice.docx",                        name: "UD-1 Summons with Notice" },
  { file: "UD-2_Verified_Complaint.docx",                         name: "UD-2 Verified Complaint" },
  { file: "UD-5_Affirmation_of_Regularity.docx",                  name: "UD-5 Affirmation of Regularity" },
  { file: "UD-6_Affidavit_of_Plaintiff.docx",                     name: "UD-6 Affidavit of Plaintiff" },
  { file: "UD-7_Affidavit_of_Defendant.docx",                     name: "UD-7 Affidavit of Defendant" },
  { file: "UD-8-1_Annual_Income_Worksheet.docx",                  name: "UD-8(1) Annual Income Worksheet" },
  { file: "UD-8-2_Maintenance_Guidelines_Worksheet.docx",         name: "UD-8(2) Maintenance Guidelines Worksheet" },
  { file: "UD-9_Notice_of_Automatic_Orders.docx",                 name: "UD-9 Notice of Automatic Orders" },
  { file: "UD-10_Findings_of_Fact_and_Conclusions_of_Law.docx",   name: "UD-10 Findings of Fact & Conclusions of Law" },
  { file: "UD-11_Judgment_of_Divorce.docx",                       name: "UD-11 Judgment of Divorce" },
  { file: "UD-13_Request_for_Judicial_Intervention.docx",         name: "UD-13 Request for Judicial Intervention" },
  { file: "UD-14_Notice_of_Entry.docx",                           name: "UD-14 Notice of Entry" },
  { file: "UD-15_Stipulation_of_Settlement.docx",                 name: "UD-15 Stipulation of Settlement" },
];

// ── Date formatter ────────────────────────────────────────────────────────────
function fmt(dateStr) {
  if (!dateStr) return "_______________";
  // Add T00:00:00 to avoid timezone-shift issues
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

// ── Build the {{variable}} map from Supabase form data ────────────────────────
export function buildVariables(data) {
  // Full names
  const plaintiffName = `${data.p_first || ""} ${data.p_middle || ""} ${data.p_last || ""}`
    .replace(/\s+/g, " ").trim();
  const defendantName = `${data.d_first || ""} ${data.d_middle || ""} ${data.d_last || ""}`
    .replace(/\s+/g, " ").trim();

  // Full addresses
  const plaintiffAddress = `${data.p_address || ""}, ${data.p_city || ""}, ${data.p_state || "New York"} ${data.p_zip || ""}`.trim();
  const defendantAddress = `${data.d_address || ""}, ${data.d_city || ""}, ${data.d_state || ""} ${data.d_zip || ""}`.trim();

  // SSNs — blank if user said No SSN
  const plaintiffSSN = data.p_has_ssn === "Sí" ? (data.p_ssn || "") : "";
  const defendantSSN  = data.d_has_ssn === "Sí" ? (data.d_ssn  || "") : "";

  // Marriage location — city + county (if NY) + state
  const mCounty = data.m_county || "";
  const mCountyPart = mCounty ? `, County of ${mCounty}` : "";
  const marriageLocation = `${data.m_city || ""}${mCountyPart}, ${data.m_state || ""}`.trim();

  // Attorney — pro se or represented
  const isProSe = data.representation !== "Contrataré un abogado/a";
  const attorneyName    = isProSe ? `${plaintiffName}, Pro Se` : (data.atty_name || "");
  const attorneyAddress = isProSe
    ? `${data.p_address || ""}, ${data.p_city || ""}, ${data.p_state || "New York"} ${data.p_zip || ""}`
    : `${data.atty_address || ""}, ${data.atty_city_state_zip || ""}`;
  const attorneyPhone   = isProSe ? (data.p_phone || "") : (data.atty_phone || "");
  const attorneyFax     = isProSe ? "" : (data.atty_fax || "");
  const attorneyBar     = isProSe ? "" : (data.atty_bar || "");

  // Filing dates
  const today       = new Date();
  const filingDate  = today.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const filingMonth = today.toLocaleDateString("en-US", { month: "long" });
  const filingYear  = today.getFullYear().toString();

  // Prior surname (only if requesting name change)
  const priorSurname = data.name_change === "Sí" ? (data.former_name || "") : "";

  return {
    // ── Plaintiff ──────────────────────────────────────────────────────────
    plaintiff_name:                   plaintiffName,
    plaintiff_address:                plaintiffAddress,
    plaintiff_address_street:         data.p_address || "",
    plaintiff_address_city_state_zip: `${data.p_city || ""}, ${data.p_state || "New York"} ${data.p_zip || ""}`,
    plaintiff_phone:                  data.p_phone || "",
    plaintiff_email:                  data.p_email || "",
    plaintiff_dob:                    fmt(data.p_dob),
    plaintiff_ssn:                    plaintiffSSN,
    plaintiff_prior_surname:          priorSurname,

    // ── Defendant ──────────────────────────────────────────────────────────
    defendant_name:                   defendantName,
    defendant_address:                defendantAddress,
    defendant_address_street:         data.d_address || "",
    defendant_address_city_state_zip: `${data.d_city || ""}, ${data.d_state || ""} ${data.d_zip || ""}`,
    defendant_phone:                  data.d_phone || "",
    defendant_dob:                    fmt(data.d_dob),
    defendant_ssn:                    defendantSSN,

    // ── Attorney ───────────────────────────────────────────────────────────
    attorney_name:                    attorneyName,
    attorney_address:                 attorneyAddress,
    attorney_address_line1:           isProSe ? (data.p_address || "") : (data.atty_address || ""),
    attorney_address_line2:           isProSe
                                        ? `${data.p_city || ""}, ${data.p_state || "New York"} ${data.p_zip || ""}`
                                        : (data.atty_city_state_zip || ""),
    attorney_phone:                   attorneyPhone,
    attorney_fax:                     attorneyFax,
    attorney_bar_number:              attorneyBar,

    // ── Marriage & case info ───────────────────────────────────────────────
    marriage_date:                    fmt(data.m_date),
    marriage_location:                marriageLocation,
    court_county:                     data.p_county || "",
    index_number:                     data.index_number || "",
    filing_date:                      filingDate,
    filing_month:                     filingMonth,
    filing_year:                      filingYear,
    stipulation_date:                 filingDate,

    // ── Health plans (defaulted — updated if collected later) ──────────────
    plaintiff_health_plan:            "NOT APPLICABLE",
    defendant_health_plan:            "NOT APPLICABLE",

    // ── Service fields (filled after filing — left blank for now) ─────────
    server_name:                      "",
    server_address:                   "",
    service_date:                     "",
  };
}

// ── Fetch a template file from /public/templates/ ────────────────────────────
async function fetchTemplate(filename) {
  const res = await fetch(`/templates/${filename}`);
  if (!res.ok) throw new Error(`Could not load template: ${filename} (${res.status})`);
  return res.arrayBuffer();
}

// ── Fill one template with variables and return a Blob ────────────────────────
async function fillTemplate(filename, variables) {
  const buffer = await fetchTemplate(filename);
  const zip = new PizZip(buffer);
  const doc = new Docxtemplater(zip, {
    delimiters: { start: "{{", end: "}}" },
    paragraphLoop: true,
    linebreaks: true,
  });
  doc.render(variables);
  return doc.getZip().generate({ type: "arraybuffer" });
}

// ── Generate all 13 documents and download as a single ZIP ───────────────────
export async function generateAllDocuments(data) {
  const variables = buildVariables(data);
  const outputZip = new JSZip();
  const failed = [];

  for (const template of TEMPLATES) {
    try {
      const filled = await fillTemplate(template.file, variables);
      outputZip.file(template.file, filled);
    } catch (err) {
      console.error(`Failed to generate ${template.name}:`, err);
      failed.push(template.name);
    }
  }

  const zipBlob = await outputZip.generateAsync({ type: "blob" });
  const lastName = (data.p_last || "documents").toLowerCase().replace(/\s+/g, "-");
  saveAs(zipBlob, `claro-legal-${lastName}-divorce-documents.zip`);

  return failed; // empty array = all good
}
