/** Reports Claro + Woo SSO probe URLs and basic API checks (no browser). */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";
const woo =
  process.env.CLARO_WOO_MY_ACCOUNT_URL?.trim() ||
  "https://fancy-runaway-koala.wpcomstaging.com/my-account/";
const email = process.env.SMOKE_EMAIL?.trim();
const password = process.env.SMOKE_PASSWORD ?? "";

async function main() {
  const ssoCheck = await fetch(`${base}/en/auth/sso-check`, { redirect: "manual" });
  const ssoLogin = await fetch(`${base}/api/auth/login?sso=1&return_to_path=%2Fen%2Fauth%2Fsso-check`, {
    redirect: "manual",
  });
  const report = {
    urls: {
      claroSsoCheck: `${base}/en/auth/sso-check`,
      claroSsoLogin: `${base}/api/auth/login?sso=1&return_to_path=%2Fen%2Fauth%2Fsso-check`,
      wooMyAccount: woo,
    },
    http: {
      ssoCheckPage: ssoCheck.status,
      ssoLoginRedirect: ssoLogin.status,
      ssoLoginLocation: ssoLogin.headers.get("location")?.slice(0, 120) ?? null,
    },
    passwordLogin: null,
    crossRead: { claroUserinfoWithoutSession: null },
  };

  const ui = await fetch(`${base}/api/auth/userinfo`);
  report.crossRead.claroUserinfoWithoutSession = ui.status;

  if (email && password) {
    const loginRes = await fetch(`${base}/api/auth/password-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const jar = [];
    const raw = typeof loginRes.headers.getSetCookie === "function" ? loginRes.headers.getSetCookie() : [];
    for (const line of raw) jar.push(line.split(";")[0]);
    const cookie = jar.join("; ");
    const userinfo = await fetch(`${base}/api/auth/userinfo`, { headers: { cookie } });
    report.passwordLogin = {
      status: loginRes.status,
      userinfo: userinfo.status,
      email: userinfo.ok ? (await userinfo.json()).userinfo?.email : null,
    };
  }

  const wooRes = await fetch(woo);
  const wooHtml = await wooRes.text();
  report.woo = {
    status: wooRes.status,
    hasClaroProvider: wooHtml.includes("claroProvider"),
    authUrlListed: wooHtml.includes("propelauthtest.com"),
  };

  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});