/**
 * Paste into DevTools → Console on the Claro web app origin (after sign-in).
 * Do NOT run on WordPress/Woo — /api/auth/userinfo does not exist there.
 */
(async () => {
  const origin = window.location.origin;
  const hint =
    "Wrong site: open your Claro URL (e.g. localhost:3000 or app.claro…), sign in, run this script there — not on wpcomstaging.com.";

  if (/wpcomstaging\.com|\/my-account/i.test(window.location.href)) {
    console.error(hint);
    return { ok: false, reason: "wordpress_origin", hint };
  }

  const userinfoRes = await fetch(`${origin}/api/auth/userinfo`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (userinfoRes.status === 401) {
    console.warn("Not signed in. Open Claro, sign in, then run this again on the same origin.");
    return { ok: false, reason: "unauthorized" };
  }

  if (userinfoRes.status === 404) {
    console.error(hint);
    console.error("Got 404 on", `${origin}/api/auth/userinfo`, "(WordPress has no this route.)");
    return { ok: false, reason: "wrong_site", hint };
  }

  if (!userinfoRes.ok) {
    const text = await userinfoRes.text();
    console.error("userinfo failed", userinfoRes.status, text.slice(0, 200));
    if (text.trimStart().startsWith("<")) {
      console.error(hint);
    }
    return { ok: false, reason: "userinfo_error", status: userinfoRes.status };
  }

  const body = await userinfoRes.json();
  const info = body.userinfo ?? body;
  const propelauthUserId = info.user_id ?? info.userId ?? null;
  const email = info.email ?? null;

  console.log("propelauth_user_id:", propelauthUserId);
  console.log("email (should match Woo billing):", email);
  console.table({ propelauth_user_id: propelauthUserId, email });

  return { ok: true, propelauth_user_id: propelauthUserId, email };
})();