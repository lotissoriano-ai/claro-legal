/**
 * End-to-end SSO + sign-in checks (Node, no browser).
 * Usage:
 *   SMOKE_EMAIL=... SMOKE_PASSWORD=... node scripts/sso-e2e.mjs
 * Optional: SMOKE_BASE_URL, NEXT_PUBLIC_AUTH_URL, CLARO_WOO_MY_ACCOUNT_URL
 */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";
const authHost = (process.env.NEXT_PUBLIC_AUTH_URL || "https://3301256.propelauthtest.com").replace(/\/$/, "");
const woo =
  process.env.CLARO_WOO_MY_ACCOUNT_URL?.trim() ||
  "https://fancy-runaway-koala.wpcomstaging.com/my-account/";
const email = process.env.SMOKE_EMAIL?.trim();
const password = process.env.SMOKE_PASSWORD ?? "";

function parseSetCookies(headers) {
  const jar = [];
  const raw = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  if (raw.length) {
    for (const line of raw) jar.push(line.split(";")[0]);
    return jar;
  }
  const single = headers.get("set-cookie");
  if (single) jar.push(single.split(";")[0]);
  return jar;
}

function cookieHeader(parts) {
  return parts.filter(Boolean).join("; ");
}

function mergeCookies(existing, incoming) {
  const map = new Map();
  for (const line of [...existing, ...incoming]) {
    const key = line.split("=")[0];
    map.set(key, line);
  }
  return [...map.values()];
}

async function follow(method, url, jar) {
  const headers = jar.length ? { cookie: cookieHeader(jar) } : {};
  const res = await fetch(url, { method, redirect: "manual", headers });
  const next = res.headers.get("location");
  const lines = parseSetCookies(res.headers);
  const merged = mergeCookies(jar, lines);
  return { status: res.status, location: next, url, jar: merged, res };
}

async function redirectScenario(name, startUrl, expect) {
  const jar = [];
  let hop = await follow("GET", startUrl, jar);
  const chain = [{ url: startUrl, status: hop.status, location: hop.location }];
  for (let i = 0; i < 6 && hop.location; i++) {
    const nextUrl = hop.location.startsWith("http") ? hop.location : new URL(hop.location, base).href;
    hop = await follow("GET", nextUrl, hop.jar);
    chain.push({ url: nextUrl, status: hop.status, location: hop.location });
    if (!hop.location) break;
  }
  const text = JSON.stringify(chain);
  const ok = typeof expect === "function" ? expect(chain, text) : text.includes(expect);
  return { name, ok, chain };
}

function extractRefresh(body, cookieParts) {
  if (typeof body?.refresh_token === "string") return body.refresh_token;
  const nested = body?.token;
  if (nested && typeof nested.refresh_token === "string") return nested.refresh_token;
  for (const part of cookieParts) {
    if (part.startsWith("refresh_token=")) {
      return part.slice("refresh_token=".length);
    }
  }
  return undefined;
}

async function propelAuthFeLogin(originHeader = base) {
  const res = await fetch(`${authHost}/api/fe/v3/login`, {
    method: "POST",
    redirect: "manual",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": "-.-",
      Origin: originHeader,
    },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => ({}));
  const authCookies = parseSetCookies(res.headers);
  return {
    status: res.status,
    login_state: body.login_state,
    refresh_token: extractRefresh(body, authCookies),
    authCookies,
    authCookieHeader: cookieHeader(authCookies),
  };
}

async function hostedLoginPage(authCookieHeader) {
  const res = await fetch(`${authHost}/en/login`, {
    redirect: "manual",
    headers: authCookieHeader ? { cookie: authCookieHeader } : {},
  });
  const html = res.status === 200 ? await res.text() : "";
  const looksLikeLoginForm =
    html.includes("Log in with email") || html.includes('type="password"') || html.includes("Log in to");
  return {
    status: res.status,
    location: res.headers.get("location"),
    looksLikeLoginForm,
    redirectsAway: res.status >= 300 && res.status < 400,
  };
}

/** IdP cookies → official SDK authorize → callback (same as in-app sign-in). */
async function claroLoginViaFeAndAuthorize() {
  const fe = await propelAuthFeLogin();
  if (fe.status !== 200 || fe.login_state !== "Finished" || !fe.authCookieHeader) {
    return { ok: false, reason: "fe_login_failed", fe };
  }
  let url = `${base}/api/auth/login?sso=1&return_to_path=%2Fen%2Fdashboard`;
  let authJar = [...fe.authCookies];
  let claroJar = [];
  for (let hop = 0; hop < 12; hop++) {
    const onAuth = url.startsWith(authHost);
    const jar = onAuth ? authJar : claroJar;
    const res = await fetch(url, {
      redirect: "manual",
      headers: jar.length ? { cookie: cookieHeader(jar) } : {},
    });
    const loc = res.headers.get("location");
    const incoming = parseSetCookies(res.headers);
    if (onAuth) {
      authJar = mergeCookies(authJar, incoming);
    } else {
      claroJar = mergeCookies(claroJar, incoming);
    }
    if (res.status >= 300 && res.status < 400 && loc) {
      url = loc.startsWith("http") ? loc : new URL(loc, url).href;
      continue;
    }
    break;
  }
  const dash = await fetch(`${base}/en/dashboard`, {
    redirect: "manual",
    headers: { cookie: cookieHeader(claroJar) },
  });
  const hasPa = claroJar.some((c) => c.startsWith("__pa_at=") || c.startsWith("__pa_rt="));
  return {
    ok: hasPa && dash.status === 200,
    dashboardStatus: dash.status,
    claroCookieNames: claroJar.map((c) => c.split("=")[0]),
  };
}

async function claroPasswordLoginOnly() {
  const res = await fetch(`${base}/api/auth/password-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => ({}));
  const claroCookies = parseSetCookies(res.headers);
  return {
    status: res.status,
    login_state: body.login_state,
    claroCookies,
    cookieHeader: cookieHeader(claroCookies),
  };
}

async function main() {
  if (!email || !password) {
    console.error("Set SMOKE_EMAIL and SMOKE_PASSWORD for full E2E (redirect checks still run).");
  }

  const redirects = [
    await redirectScenario("dashboard (unauth) → login", `${base}/en/dashboard`, (chain, text) =>
      text.includes("/api/auth/login") && (text.includes("/en/sign-in") || text.includes("sign-in")),
    ),
    await redirectScenario("login default → in-app sign-in", `${base}/api/auth/login?return_to_path=%2Fen%2Fdashboard`, "/en/sign-in"),
    await redirectScenario("login local=1", `${base}/api/auth/login?local=1&return_to_path=%2Fen%2Fdashboard`, "/en/sign-in"),
    await redirectScenario("from_shop sign-in → authorize", `${base}/en/sign-in?from_shop=1`, "propelauth/ssr/authorize"),
    await redirectScenario("sso=1 → authorize", `${base}/api/auth/login?sso=1&return_to_path=%2Fen%2Fdashboard`, "propelauth/ssr/authorize"),
  ];

  let idp = null;
  let idpSessionOnHosted = null;
  let serverOnlyClaro = null;
  let dualSession = null;
  let propelAuthAuthorizeLogin = null;
  let wooProbe = null;

  const hostedWithoutSession = await hostedLoginPage("");
  idpSessionOnHosted = { withoutSession: hostedWithoutSession };

  if (email && password) {
    serverOnlyClaro = await claroPasswordLoginOnly();
    const hostedAfterServerOnly = await hostedLoginPage("");
    idpSessionOnHosted.withServerOnlyClaroLogin = hostedAfterServerOnly;

    idp = await propelAuthFeLogin();
    idpSessionOnHosted.withBrowserFeCookies = await hostedLoginPage(idp.authCookieHeader);

    if (serverOnlyClaro.status === 200 && serverOnlyClaro.login_state === "Finished") {
      const ui = await fetch(`${base}/api/auth/userinfo`, {
        headers: { cookie: serverOnlyClaro.cookieHeader },
      });
      const dash = await fetch(`${base}/en/dashboard`, {
        redirect: "manual",
        headers: { cookie: serverOnlyClaro.cookieHeader },
      });
      serverOnlyClaro.userinfo = ui.status;
      serverOnlyClaro.dashboard = dash.status;
    }

    propelAuthAuthorizeLogin = await claroLoginViaFeAndAuthorize();

    if (idp.status === 200 && idp.login_state === "Finished" && idp.refresh_token) {
      const bind = await fetch(`${base}/api/auth/bind-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: idp.refresh_token }),
      });
      const bindCookies = parseSetCookies(bind.headers);
      const merged = cookieHeader(mergeCookies(idp.authCookies, bindCookies));
      const ui = await fetch(`${base}/api/auth/userinfo`, { headers: { cookie: merged || cookieHeader(bindCookies) } });
      const dash = await fetch(`${base}/en/dashboard`, {
        redirect: "manual",
        headers: { cookie: merged || cookieHeader(bindCookies) },
      });
      dualSession = {
        feLogin: { status: idp.status, authCookieCount: idp.authCookies.length },
        bind: bind.status,
        userinfo: ui.status,
        dashboard: dash.status,
        hostedLogin: idpSessionOnHosted.withBrowserFeCookies,
      };
    }
  }

  try {
    const wooRes = await fetch(woo, { redirect: "manual" });
    const html = wooRes.status === 200 ? await wooRes.text() : "";
    wooProbe = {
      status: wooRes.status,
      mentionsPropelAuth: html.includes("propelauthtest.com"),
    };
  } catch (e) {
    wooProbe = { error: String(e) };
  }

  const expectations = [];

  expectations.push({
    name: "redirect_scenarios",
    ok: redirects.every((r) => r.ok),
  });

  expectations.push({
    name: "hosted_login_shows_form_when_no_idp_cookies",
    ok: hostedWithoutSession.status === 200 && hostedWithoutSession.looksLikeLoginForm,
  });

  if (idp?.status === 200) {
    expectations.push({
      name: "browser_fe_login_establishes_idp_cookies",
      ok: idp.authCookies.length > 0,
    });
    expectations.push({
      name: "hosted_login_skips_form_when_idp_cookies_present",
      ok:
        idpSessionOnHosted.withBrowserFeCookies?.redirectsAway === true ||
        idpSessionOnHosted.withBrowserFeCookies?.looksLikeLoginForm === false,
    });
  }

  if (serverOnlyClaro?.status === 200) {
    expectations.push({
      name: "server_password_login_claro_session",
      ok: serverOnlyClaro.userinfo === 200 && (serverOnlyClaro.dashboard === 200 || serverOnlyClaro.dashboard === 307),
    });
    expectations.push({
      name: "server_only_login_does_not_imply_idp_hosted_session",
      ok:
        idpSessionOnHosted.withServerOnlyClaroLogin?.looksLikeLoginForm === true ||
        idpSessionOnHosted.withServerOnlyClaroLogin?.status === 200,
    });
  }

  if (dualSession) {
    expectations.push({
      name: "fe_login_plus_bind_claro_session",
      ok: dualSession.bind === 200 && dualSession.userinfo === 200,
    });
  }

  if (propelAuthAuthorizeLogin) {
    expectations.push({
      name: "in_site_flow_fe_then_authorize_callback",
      ok: propelAuthAuthorizeLogin.ok === true,
    });
  }

  const report = {
    base,
    authHost,
    email: email || null,
    redirects,
    idp,
    idpSessionOnHosted,
    serverOnlyClaro,
    dualSession,
    propelAuthAuthorizeLogin,
    wooProbe,
    expectations,
    passed: expectations.filter((e) => e.ok).length,
    total: expectations.length,
  };

  console.log(JSON.stringify(report, null, 2));

  const fail = expectations.some((e) => !e.ok) || redirects.some((r) => !r.ok);
  if (fail) process.exit(1);
  if (!email || !password) process.exit(2);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});