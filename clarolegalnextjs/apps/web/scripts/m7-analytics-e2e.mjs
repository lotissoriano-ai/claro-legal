const web = "http://localhost:3000";
const access = "http://localhost:8010";
const caseApi = "http://localhost:8011";

const ADMIN = { email: "admin.local@codaemonsoftwares.com", password: "ClaroAdmin-2026!" };
const CLIENT = { email: "claro.local@codaemonsoftwares.com", password: "ClaroLocal-2026!" };

function cookies(headers) {
  const raw = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  return raw.map((l) => l.split(";")[0]).join("; ");
}

async function login(user) {
  const res = await fetch(`${web}/api/auth/password-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
  const jar = cookies(res.headers);
  await fetch(`${web}/api/auth/bind-session`, { method: "POST", headers: { cookie: jar } });
  const token = jar.match(/__pa_at=([^;]+)/)?.[1];
  if (!token) throw new Error(`No token for ${user.email} (status ${res.status})`);
  return { jar, token };
}

function assert(label, ok, detail = "") {
  const mark = ok ? "PASS" : "FAIL";
  console.log(`${mark}  ${label}${detail && !ok ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

let failures = 0;

async function main() {
  const admin = await login(ADMIN);
  const client = await login(CLIENT);

  const denied = await fetch(`${access}/api/v1/admin/analytics/matters?limit=1`, {
    headers: { Authorization: `Bearer ${client.token}` },
  });
  assert("Client blocked from analytics", denied.status === 403 || denied.status === 404, String(denied.status));

  const summary = await fetch(`${access}/api/v1/admin/analytics`, {
    headers: { Authorization: `Bearer ${admin.token}` },
  });
  const summaryBody = summary.ok ? await summary.json() : {};
  assert("Admin analytics summary", summary.status === 200);
  assert("Engagement KPIs present", typeof summaryBody.engagement?.total === "number");

  const list = await fetch(`${access}/api/v1/admin/analytics/matters?limit=5&created_days=0`, {
    headers: { Authorization: `Bearer ${admin.token}` },
  });
  const listText = await list.text();
  let listBody = {};
  if (list.ok) {
    try {
      listBody = JSON.parse(listText);
    } catch {
      listBody = {};
    }
  }
  assert("Analytics matter list", list.status === 200, listText.slice(0, 200));
  const matters = Array.isArray(listBody.matters) ? listBody.matters : [];
  assert("List returns matters", matters.length > 0);
  assert("progress_available flag", listBody.progress_available === true, JSON.stringify(listBody.progress_available));

  const first = matters[0];
  assert("Drill-down progress %", typeof first.progress_percent === "number" || first.questionnaire_started === false);
  assert("Drill-down document status", typeof first.document_generation_status === "string");

  if (matters.length > 0) {
    const batch = await fetch(`${caseApi}/api/v1/admin/analytics/questionnaire-progress`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${admin.token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ matter_ids: matters.slice(0, 3).map((m) => m.id) }),
    });
    const batchText = await batch.text();
    let batchBody = {};
    try {
      batchBody = JSON.parse(batchText);
    } catch {
      batchBody = {};
    }
    assert("Case progress batch", batch.status === 200, `${batch.status} ${batchText.slice(0, 200)}`);
    assert("Batch items", Array.isArray(batchBody.items) && batchBody.items.length > 0);
  }

  const exportRes = await fetch(`${access}/api/v1/admin/analytics/matters/export?created_days=0&limit=5`, {
    headers: { Authorization: `Bearer ${admin.token}`, Accept: "text/csv" },
  });
  const csv = await exportRes.text();
  const ctype = exportRes.headers.get("content-type") || "";
  assert("CSV export HTTP 200", exportRes.status === 200, String(exportRes.status));
  assert("CSV content-type", ctype.includes("text/csv"));
  assert("CSV header row", csv.startsWith("\ufeffmatter_id,") || csv.startsWith("matter_id,"));
  const lines = csv.trim().split(/\r?\n/);
  assert("CSV has data rows", lines.length >= 2, `lines=${lines.length}`);
  assert("CSV columns include progress_percent", lines[0].includes("progress_percent"));

  const bffExport = await fetch(`${web}/api/admin/analytics/export?created_days=0`, {
    headers: { cookie: admin.jar },
  });
  const bffCsv = await bffExport.text();
  assert("BFF CSV export", bffExport.status === 200, String(bffExport.status));
  assert("BFF CSV body", bffCsv.includes("matter_id") && bffCsv.split(/\r?\n/).length >= 2);

  const page = await fetch(`${web}/en/admin/analytics`, { headers: { cookie: admin.jar }, redirect: "manual" });
  assert("Analytics page", page.status === 200 || page.status === 307, String(page.status));

  console.log(`\n${failures === 0 ? "All checks passed." : failures + " check(s) failed."}`);
  process.exit(failures > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});