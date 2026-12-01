/**
 * Sign-in stays on localhost (no browser hop to PropelAuth hosted login).
 * Shop SSO is client-side; server returns sign-in HTML.
 * Usage: node scripts/shop-auth-flow-check.mjs
 */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";

function mergeCookieJar(existing, setCookieLines) {
  const jar = { ...(existing ?? {}) };
  for (const line of setCookieLines) {
    const [pair] = line.split(";");
    const idx = pair.indexOf("=");
    if (idx < 0) continue;
    const name = pair.slice(0, idx).trim();
    const value = pair.slice(idx + 1).trim();
    if (value === "" || line.toLowerCase().includes("max-age=0")) {
      delete jar[name];
    } else {
      jar[name] = value;
    }
  }
  return jar;
}

function jarHeader(jar) {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

async function follow(path, cookieJar) {
  const headers = cookieJar && Object.keys(cookieJar).length > 0 ? { Cookie: jarHeader(cookieJar) } : {};
  const res = await fetch(`${base}${path}`, { redirect: "manual", headers });
  const location = res.headers.get("location") ?? "";
  const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const nextJar = mergeCookieJar(cookieJar, setCookies);
  return { status: res.status, location, jar: nextJar, setCookies };
}

function isHostedPropelAuth(location) {
  return /propelauthtest\.com|propelauth\.com/i.test(location);
}

async function main() {
  const dashboardReturn = "/en/sign-in?return_to_path=%2Fen%2Fdashboard";
  const blocked = "/en/sign-in?return_to_path=%2Fen%2Fdashboard&shop_logout=1";
  const fromShop = "/en/sign-in?return_to_path=%2Fen%2Fdashboard&from_shop=1";
  const root = "/";

  const [normal, logoutForm, shop, home] = await Promise.all([
    follow(dashboardReturn),
    follow(blocked),
    follow(fromShop),
    follow(root),
  ]);

  const afterLogoutVisit = await follow(dashboardReturn, logoutForm.jar);

  const onLocalhostSignIn = (row) =>
    row.status === 200 ||
    (row.status >= 300 && row.status < 400 && row.location.startsWith("/") && !isHostedPropelAuth(row.location));

  const normalLocal = onLocalhostSignIn(normal) && !isHostedPropelAuth(normal.location);
  const logoutKeepsForm = logoutForm.status === 200;
  const blockCookieSet = logoutForm.setCookies.some((c) => c.startsWith("claro_shop_sso_block="));
  const afterLogoutKeepsForm = afterLogoutVisit.status === 200;
  const shopLocal = onLocalhostSignIn(shop) && !isHostedPropelAuth(shop.location);
  const homeToSignIn =
    home.status >= 300 && home.status < 400 && home.location.includes("sign-in") && !isHostedPropelAuth(home.location);

  const ok = normalLocal && logoutKeepsForm && blockCookieSet && afterLogoutKeepsForm && shopLocal && homeToSignIn;

  console.log(
    JSON.stringify(
      {
        ok,
        normal,
        logoutForm,
        afterLogoutVisit,
        shop,
        home,
        wooLogoutReturnHint:
          "http://localhost:3000/en/sign-in?shop_logout=1&return_to_path=%2Fen%2Fdashboard",
        wooLoginReturnHint:
          "http://localhost:3000/en/sign-in?from_shop=1&return_to_path=%2Fen%2Fdashboard",
      },
      null,
      2,
    ),
  );
  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});