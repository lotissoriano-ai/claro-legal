/** Trace https://AUTH/en/login → app (expect dashboard, not sign-in). */
const auth = (process.env.NEXT_PUBLIC_AUTH_URL || "https://3301256.propelauthtest.com").replace(/\/$/, "");
const base = process.env.SMOKE_BASE_URL || "http://localhost:3000";
const email = process.env.SMOKE_EMAIL;
const password = process.env.SMOKE_PASSWORD;

function merge(a, b) {
  const m = new Map();
  for (const line of [...a, ...b]) m.set(line.split("=")[0], line);
  return [...m.values()];
}

async function main() {
  if (!email || !password) throw new Error("SMOKE_EMAIL/SMOKE_PASSWORD");
  const login = await fetch(`${auth}/api/fe/v3/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": "-.-",
      Origin: base,
    },
    body: JSON.stringify({ email, password }),
  });
  let authJar = (login.headers.getSetCookie?.() || []).map((l) => l.split(";")[0]);
  let claroJar = [];
  let url = `${auth}/en/login`;
  const chain = [];
  for (let i = 0; i < 15; i++) {
    const onAuth = url.startsWith(auth);
    const jar = onAuth ? authJar : claroJar;
    const res = await fetch(url, {
      redirect: "manual",
      headers: jar.length ? { cookie: jar.join("; ") } : {},
    });
    const inc = (res.headers.getSetCookie?.() || []).map((l) => l.split(";")[0]);
    if (onAuth) authJar = merge(authJar, inc);
    else claroJar = merge(claroJar, inc);
    const loc = res.headers.get("location");
    chain.push({ status: res.status, url, location: loc });
    if (!loc) break;
    url = loc.startsWith("http") ? loc : new URL(loc, url).href;
  }
  const landedOnSignIn = chain.some((h) => h.url.includes("/en/sign-in"));
  const landedOnDashboard = chain.some((h) => (h.location || h.url).includes("/en/dashboard"));
  console.log(JSON.stringify({ chain, landedOnSignIn, landedOnDashboard }, null, 2));
  if (landedOnSignIn) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});