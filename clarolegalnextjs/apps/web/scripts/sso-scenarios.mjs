/** SSO redirect scenario checks (run with web on localhost:3000). */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";
const woo =
  process.env.CLARO_WOO_MY_ACCOUNT_URL?.trim() ||
  "https://fancy-runaway-koala.wpcomstaging.com/my-account/";

async function follow(method, url, jar) {
  const headers = jar.length ? { cookie: jar.join("; ") } : {};
  const res = await fetch(url, { method, redirect: "manual", headers });
  const next = res.headers.get("location");
  const lines = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  for (const line of lines) jar.push(line.split(";")[0]);
  return { status: res.status, location: next, url };
}

async function scenario(name, startUrl, expect) {
  const jar = [];
  let hop = await follow("GET", startUrl, jar);
  const chain = [{ url: startUrl, ...hop }];
  for (let i = 0; i < 5 && hop.location; i++) {
    const nextUrl = hop.location.startsWith("http") ? hop.location : new URL(hop.location, base).href;
    hop = await follow("GET", nextUrl, jar);
    chain.push({ url: nextUrl, status: hop.status, location: hop.location });
    if (!hop.location) break;
  }
  const last = chain[chain.length - 1];
  const ok =
    typeof expect === "function"
      ? expect(chain, last)
      : chain.some((h) => (h.url + (h.location || "")).includes(expect));
  return { name, ok, chain: chain.map((h) => ({ status: h.status, url: h.url, location: h.location })) };
}

async function main() {
  const tests = [
    await scenario("protected dashboard → in-app login", `${base}/en/dashboard`, (chain) => {
      const text = JSON.stringify(chain);
      return text.includes("/api/auth/login") && text.includes("/en/sign-in");
    }),
    await scenario("login local=1 → in-app sign-in", `${base}/api/auth/login?local=1&return_to_path=%2Fen%2Fdashboard`, "/en/sign-in"),
    await scenario("sign-in local=1 page", `${base}/en/sign-in?local=1`, (chain, last) => last.status === 200 && last.url.includes("/sign-in")),
    await scenario("sign-in from_shop → SSO", `${base}/en/sign-in?from_shop=1&return_to_path=%2Fen%2Fdashboard`, "authorize"),
    await scenario("explicit sso login", `${base}/api/auth/login?sso=1&return_to_path=%2Fen%2Fsso-check`, "authorize"),
    await scenario("sso-check page", `${base}/en/auth/sso-check`, (c, last) => last.status === 200),
  ];

  let passwordLogin = null;
  const email = process.env.SMOKE_EMAIL?.trim();
  const password = process.env.SMOKE_PASSWORD ?? "";
  if (email && password) {
    const loginRes = await fetch(`${base}/api/auth/password-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const jar = [];
    const raw = typeof loginRes.headers.getSetCookie === "function" ? loginRes.headers.getSetCookie() : [];
    for (const line of raw) jar.push(line.split(";")[0]);
    const dash = await fetch(`${base}/en/dashboard`, { headers: { cookie: jar.join("; ") } });
    passwordLogin = { login: loginRes.status, dashboard: dash.status };
  }

  console.log(
    JSON.stringify(
      {
        urls: {
          claroHome: `${base}/en`,
          claroDashboard: `${base}/en/dashboard`,
          claroSignInLocal: `${base}/en/sign-in?local=1&return_to_path=%2Fen%2Fdashboard`,
          claroSignInFromShop: `${base}/en/sign-in?from_shop=1&return_to_path=%2Fen%2Fdashboard`,
          claroSsoCheck: `${base}/en/auth/sso-check`,
          claroSsoAuthorize: `${base}/api/auth/login?sso=1&return_to_path=%2Fen%2Fdashboard`,
          claroLoginLocalApi: `${base}/api/auth/login?local=1&return_to_path=%2Fen%2Fdashboard`,
          claroShopSync: `${base}/en/auth/shop-sync?return_to_path=%2Fen%2Fdashboard`,
          claroCallback: `${base}/api/auth/callback`,
          wooMyAccount: woo,
          propelAuthHosted: "https://3301256.propelauthtest.com",
          propelAuthDashboard: "https://app.propelauthtest.com (project settings)",
        },
        scenarios: tests,
        passwordLogin,
        passed: tests.filter((t) => t.ok).length,
        total: tests.length,
      },
      null,
      2,
    ),
  );
  if (tests.some((t) => !t.ok)) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});