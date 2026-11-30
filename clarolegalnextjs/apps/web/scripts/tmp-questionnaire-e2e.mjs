const base = "http://localhost:3000";
const matter = process.argv[2] || "795e4c51-6b10-43f0-bc38-a5ac2cd44021";

function cookies(headers) {
  const raw = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  return raw.map((l) => l.split(";")[0]).join("; ");
}

async function main() {
  const login = await fetch(`${base}/api/auth/password-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "claro.local@codaemonsoftwares.com", password: "ClaroLocal-2026!" }),
  });
  const jar = cookies(login.headers);
  await fetch(`${base}/api/auth/bind-session`, { method: "POST", headers: { cookie: jar } });

  const token = jar.match(/__pa_at=([^;]+)/)?.[1];
  if (!token) throw new Error("No __pa_at after login");

  const perm = await fetch(`http://localhost:8010/api/v1/matters/${matter}/permissions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const permText = await perm.text();
  console.log("ACCESS /permissions", perm.status, permText);

  const state = await fetch(`http://localhost:8011/api/v1/matters/${matter}/questionnaire/state`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const stateText = await state.text();
  console.log("CASE /questionnaire/state", state.status, stateText.slice(0, 500));

  const bff = await fetch(`${base}/api/matters/${matter}/questionnaire`, { headers: { cookie: jar } });
  const bffText = await bff.text();
  console.log("BFF /questionnaire", bff.status, bffText.slice(0, 500));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});