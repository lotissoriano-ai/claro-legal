/** Login + logout HTTP smoke (localhost:3000). Set SMOKE_EMAIL / SMOKE_PASSWORD. */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";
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
  return parts.join("; ");
}

function hasSessionCookies(parts) {
  return parts.some((p) => p.startsWith("__pa_at=") || p.startsWith("__pa_rt="));
}

function cookiesCleared(setCookieLines) {
  const text = setCookieLines.join("\n");
  const atCleared = /__pa_at=;\s*Path/i.test(text) || /__pa_at=[^;]*;\s*[^;]*Max-Age=0/i.test(text);
  const rtCleared = /__pa_rt=;\s*Path/i.test(text) || /__pa_rt=[^;]*;\s*[^;]*Max-Age=0/i.test(text);
  return atCleared && rtCleared;
}

async function main() {
  if (!email || !password) {
    throw new Error("Set SMOKE_EMAIL and SMOKE_PASSWORD");
  }

  const loginRes = await fetch(`${base}/api/auth/password-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const loginBody = await loginRes.json().catch(() => ({}));
  const loginCookies = parseSetCookies(loginRes.headers);

  const login = {
    status: loginRes.status,
    login_state: loginBody.login_state,
    error: loginBody.error,
    hasSessionCookies: hasSessionCookies(loginCookies),
  };

  if (!loginRes.ok) {
    console.log(JSON.stringify({ login, logout: null, afterLogout: null }, null, 2));
    process.exit(1);
  }

  const session = cookieHeader(loginCookies);
  const userinfoRes = await fetch(`${base}/api/auth/userinfo`, {
    headers: { cookie: session },
  });
  const userinfo = { status: userinfoRes.status };

  const dashRes = await fetch(`${base}/en/dashboard`, {
    redirect: "manual",
    headers: { cookie: session },
  });
  const dash = {
    status: dashRes.status,
    location: dashRes.headers.get("location"),
  };

  const logoutRes = await fetch(`${base}/api/auth/logout`, {
    method: "POST",
    headers: { cookie: session },
  });
  const logoutCookies = parseSetCookies(logoutRes.headers);
  const logout = {
    status: logoutRes.status,
    cookiesCleared: cookiesCleared(logoutCookies),
  };

  const clearedJar = logoutCookies.filter((c) => !c.startsWith("__pa_at=") && !c.startsWith("__pa_rt="));
  const userinfoAfter = await fetch(`${base}/api/auth/userinfo`, {
    headers: { cookie: cookieHeader(clearedJar) },
  });
  const afterLogout = { userinfoStatus: userinfoAfter.status };

  const loginRedirect = await fetch(`${base}/api/auth/login?return_to_path=%2Fen%2Fdashboard`, {
    redirect: "manual",
    headers: { cookie: cookieHeader(logoutCookies) },
  });
  const signedOutRedirect = {
    status: loginRedirect.status,
    location: loginRedirect.headers.get("location") || "",
  };

  console.log(
    JSON.stringify({ email, login, userinfo, dash, logout, afterLogout, signedOutRedirect }, null, 2),
  );

  const ok =
    login.status === 200 &&
    login.login_state === "Finished" &&
    login.hasSessionCookies &&
    userinfo.status === 200 &&
    (dash.status === 200 || dash.status === 307) &&
    logout.status === 200 &&
    afterLogout.userinfoStatus === 401;
  if (!ok) process.exit(1);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});